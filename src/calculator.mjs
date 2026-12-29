import { calculate, choices, defaults, lookup, metrics, providers, ranges } from './model.mjs';
import { markdown } from './report.mjs';

const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const count = (n, noun) => fmt(n) + ' ' + noun + (n === 1 ? '' : 's');
const maxLimits = 12;
const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
// Keep names short, but distinguish plans and separate quotas on the same plan.
function label(row) {
  if (row.provider === 'Custom') return row.product;
  const family = providers.filter(r => r.provider === row.provider);
  const product = family.filter(r => r.product === row.product);
  const parts = [row.provider];
  if (family.length !== product.length) parts.push(row.product);
  if (parts.length === 1 || product.some(r => r.plan !== row.plan)) parts.push(row.plan);
  if (product.some(r => r.plan === row.plan && r.metric !== row.metric)) parts.push(metrics[row.metric]);
  return parts.join(' · ');
}
const compatible = (row,dir) => row.direction === 'both' || row.direction === dir;
const sources = row => row.sources.map((url,i) =>
  `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">Source ${i+1} ↗</a>`).join(' ');
const facts = row => `<p>${esc(row.scope)}</p><p>${esc(row.behavior)}</p><p>${esc(row.settings)}</p>
  ${row.checked ? `<p>Checked ${row.checked} · ${sources(row)}</p>` : ''}`;
const num = (key,value,title,index='',suffix='') => {
  const [min,max] = ranges[key];
  return `<label>${title}<span class="vl-box"><input type="number" required inputmode="numeric"
    min="${min}" max="${max}" step="1" data-index="${index}" data-key="${key}"
    value="${value ?? ''}" placeholder="Enter cap">${suffix ? `<small>${suffix}</small>` : ''}</span></label>`;
};
const planText = r => unique([r.provider,r.plan,r.product,metrics[r.metric]]).join(' · ');
function searchTerms(query) {
  return query.toLowerCase()
    .replace(/\b(?:calls|starts)\s+per\s+second\b/g, 'cps')
    .replace(/\brequests\s+per\s+minute\b/g, 'rpm')
    .replace(/\bcalls\s+per\s+hour\b/g, 'hourly')
    .replace(/\bcalls\s+per\s+day\b/g, 'daily')
    .split(/\s+/).filter(Boolean);
}
function matchesSearch(row, terms) {
  const text = [planText(row),row.settings,row.behavior,row.scope,row.id].join(' ').toLowerCase();
  return terms.every(term => {
    if (['cps','rpm','hourly','daily'].includes(term)) return row.metric === term;
    if (term === 'inbound' || term === 'outbound') return compatible(row,term);
    return text.includes(term);
  });
}
const options = (rows,value) => rows.map(r =>
  `<option value="${r.id}" ${r.id===value?'selected':''}>${esc(planText(r))}</option>`).join('');
const unique = values => [...new Set(values)];
const download = (file,text,type) => {
  const a = document.createElement('a');
  a.download = file;
  a.href = URL.createObjectURL(new Blob([text],{type}));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),1000);
};
const csv = r => {
  const rows = [['Provider','Product','Plan','Metric','Cap','Used','Units per attempt','Required','Extra','Planned attempts/h','Excess starts in 1s'],
    ...r.checks.map(x=>[x.provider,x.product,x.plan,x.metric,x.cap,x.used,x.units,x.required,x.extra,x.planned,x.burstExcess])];
  return rows.map(row=>row.map(cell=>'"'+String(cell).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
};
function limitCard(item,i,state) {
  const r=lookup(item.id);
  const rows=choices.filter(x=>compatible(x,state.direction));
  return `<div class="vl-limit">
    <div class="vl-flex"><label for="vl-p-${i}">${metrics[r.metric]}</label>
    <button type="button" data-remove="${i}" ${state.limits.length===1?'disabled':''} aria-label="Remove ${esc(label(r))}">Remove</button></div>
    <select id="vl-p-${i}" data-replace="${i}">${options(rows,r.id)}</select>
    <div class="vl-trio">${num('cap',item.cap,'Your limit',i)}${num('used',item.used,'In use',i)}${num('units',item.units,'Per attempt',i)}</div>
    <details><summary>${r.value===null?'Account specific':'Listed limit · '+fmt(r.value)} · How to check</summary>
      ${facts(r)}</details>
  </div>`;
}
function chart(r) {
  const n = r.inputs.attempts;
  const perHour = Math.max(1,n,r.planned,r.maximum);
  return `<div class="vl-chart" role="img" aria-label="Hourly target ${fmt(n)}, planned capacity ${fmt(r.planned)}, full occupancy ${fmt(r.maximum)}">
    ${[['Target',n],['Planned',r.planned],['Full occupancy',r.maximum]].map(([name,value],i)=>
      `<div><span>${name}</span><div><i class="vl-bar-${i}" style="width:${100*value/perHour}%"></i></div><b>${fmt(value)}</b></div>`).join('')}
    </div>`;
}
function resultHTML(r, saved) {
  const {inputs,shortfall,planned,slots,needed,burst,coverage}=r;
  const first = r.bottlenecks.map(id=>esc(label(lookup(id)))).join(' + ');
  const diff = saved ? planned - saved.planned : 0;
  const load = r.offeredLoad.toLocaleString('en-US', {maximumFractionDigits: 6});
  return `<div class="vl-dark">
    <div class="vl-flex"><span class="vl-tag">Busy hour · ${inputs.direction}</span>
    <span class="vl-status ${shortfall?'vl-amber':''}">${shortfall?fmt(shortfall)+' below target':'Within plan'}</span></div>
    <div class="vl-total"><strong>${fmt(planned)}</strong> attempts / hour</div>
    <p>${first} ${r.bottlenecks.length===1?'sets':'set'} the planning limit.</p>
    <div class="vl-stats"><div><b>${slots===null?'—':fmt(slots)}</b>Available slots</div>
      <div><b>${fmt(needed)}</b>Slots needed</div><div><b>${fmt(inputs.utilization)}%</b>Occupancy target</div></div>
    ${chart(r)}
    ${saved?`<p class="vl-delta">${diff>0?'+':''}${fmt(diff)} attempts/h vs saved plan (${fmt(saved.planned)}/h)
      <button data-action="restore">Restore</button> <button data-action="clear">Clear</button></p>`:''}
  </div>
  <div class="vl-review">
    <h3>Which limit comes first?</h3>
    ${r.checks.map(x=>`<div class="vl-check"><div class="vl-flex"><strong>${esc(label(x))}</strong>
       <b>${fmt(x.planned)} / h</b></div><p>${metrics[x.metric]} · ${fmt(x.required)} needed including other use · ${fmt(x.cap)} set</p>
       ${x.extra?`<p class="vl-warn">Raise this limit by ${fmt(x.extra)} or reduce the hourly target.</p>`:''}
       ${x.extra||x.burstExcess?`<p>${esc(x.behavior)}</p>`:''}</div>`).join('')}
    ${!coverage.concurrency?'<p class="vl-warn">Add a concurrent call or stream limit to check available slots.</p>':''}
    <div class="vl-burst">
      <h3>${fmt(burst.within)} of ${count(burst.requested,'start')} ${burst.requested===1?'fits':'fit'} in one second</h3>
      <p>${burst.above?fmt(burst.above)+' above the limits for '+burst.constraints.map(id=>esc(label(lookup(id)))).join(', ')+'. ':' '}This separate check assumes all free slots are idle and the full unused rate allowance is available.</p>
      ${!coverage.cps?'<p class="vl-warn">No per-second rate selected. A shorter burst limit may still apply.</p>':''}
    </div>
    <details><summary>How the estimate works</summary>
      <p>${count(inputs.attempts,'attempt')} × ${count(inputs.seconds,'second')} ÷ 3,600 ${Number.isInteger(r.offeredLoad)?'=':'≈'} ${load} occupied slot${r.offeredLoad===1?'':'s'} on average. Divide by ${fmt(inputs.utilization)}% and round up to get ${count(needed,'slot')}.</p>
      <p>The hourly estimate assumes steady traffic and checks only the limits you add. We apply the occupancy target only to calls and streams. We fit whole attempts in each rate window, then use the lowest capacity across your selections. The whole remaining daily allowance can go to this hour.</p>
      <p>Check actual call overlap, setup time, retries and temporary limits. Queues, paid burst allowances and successful outcomes need separate checks.</p>
    </details>
  </div>`;
}

function editable(input) {
  return {...input,limits:input.limits.map(({id,cap=lookup(id).value,used=0,units=1})=>({id,cap,used,units}))};
}
export function searchProviders(query, {metric='', direction=''} = {}) {
  const terms = searchTerms(query);
  return providers.filter(r => (!metric || metric===r.metric) &&
    (!direction || compatible(r,direction)) && matchesSearch(r,terms));
}

export function mountCalculator(root, {examples={}} = {}) {
  let state=editable(defaults), saved=null, result;
  const $=s=>root.querySelector(s);
  const say=text=>{$('.vl-message').textContent=text;};
  root.classList.add('voice-limits');
  root.innerHTML=`<div class="vl-toolbar"><div class="vl-actions">
    ${Object.keys(examples).length ? `<select class="vl-examples" aria-label="Load an example">
      <option value="">Examples</option>
      ${Object.keys(examples).map(name=>`<option>${esc(name)}</option>`).join('')}
    </select>` : ''}
    <button data-action="reset">Reset</button><button data-action="save">Compare plan</button>
    <button data-action="import">Import JSON</button><input type="file" accept=".json,application/json" hidden>
    </div><div class="vl-actions">
    <button data-action="export">Save JSON</button><button data-action="csv">Export CSV</button>
    <button data-action="report">Report ↓</button><button data-action="print">Print</button>
    </div></div><div role="status" class="vl-message"></div>
    <a class="vl-mobile" href="#vl-results"></a><div class="vl-grid">
      <div class="vl-pane vl-form"></div>
      <div class="vl-pane vl-results" id="vl-results" aria-live="polite" aria-atomic="true"></div>
    </div>
    <section id="providers" class="vl-directory">
      <div class="vl-flex"><h2>Provider limits</h2><button data-action="data">Download JSON ↓</button></div>
      <p>${providers.length} limits across ${unique(providers.map(r=>r.provider)).length} providers. Check your account before relying on a published default or ceiling. Select a row to see what happens at the limit.</p>
      <div class="vl-filters"><input type="search" aria-label="Search provider limits" placeholder="Search provider, plan or setting">
      <select aria-label="Filter by metric"><option value="">All limits</option>${Object.entries(metrics).map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select>
      <select aria-label="Filter by direction"><option value="">All directions</option><option value="inbound">Inbound</option><option value="outbound">Outbound</option></select></div>
      <div class="vl-list"></div>
    </section>`;
  function directory() {
    const query=$('[type=search]').value;
    const full=state.limits.length>=maxLimits;
    const metric=$('.vl-filters select').value, direction=$('.vl-filters select:last-child').value;
    const matches=searchProviders(query,{metric,direction});
    $('.vl-list').innerHTML=`<p role="status">${count(matches.length,'matching limit')}</p>`+matches.map(r=>{
      const chosen=state.limits.some(l=>l.id===r.id);
      const fits=compatible(r,state.direction);
      const action=chosen?'In your plan':full?'Remove a limit first':fits?'Add to calculator ↑':'Switch to '+r.direction+' first';
      return `<details><summary><span>${esc(r.provider)}<small>${esc(r.product)}</small></span>
        <span>${esc(r.plan)}<small>${r.direction==='both'?'Inbound & outbound':r.direction}</small></span>
        <span>${r.value===null?'Check account':(Number(/^Up to (\d+)/i.exec(r.scope)?.[1])===r.value?'Up to ':'')+fmt(r.value)}<small>${metrics[r.metric]}</small></span></summary>
        <div>${facts(r)}<button data-use="${r.id}" ${chosen||full||!fits?'disabled':''}>${action}</button></div></details>`;
    }).join('');
  }
  function render() {
    const full=state.limits.length>=maxLimits;
    $('.vl-form').innerHTML=`<div class="vl-flex"><h2>Call traffic</h2>
      <select aria-label="Call direction" class="vl-dir"><option value="outbound">Outbound</option><option value="inbound">Inbound</option></select></div>
      <div class="vl-pair">${num('attempts',state.attempts,'Busiest hour','','calls')}
      ${num('seconds',state.seconds,'Average duration','','sec')}
      ${num('utilization',state.utilization,'Target occupancy','','%')}
      ${num('burst',state.burst,'Starts in one second')}</div>
      <p>Count retries as attempts. Include time spent ringing if it holds a line.</p>
      <div class="vl-flex vl-heading"><h2>Your limits</h2><a href="#providers">Browse list ↓</a></div>
      <p>Use the cap for each service on your call path. Enter other traffic under “In use” and the lines, streams or requests each attempt needs under “Per attempt”.</p>
      ${state.limits.map((l,i)=>limitCard(l,i,state)).join('')}
      <label class="vl-add">Add another limit<select aria-label="Add another limit" ${full?'disabled':''}>
        <option value="">${full?'Remove a limit first':'Select a provider or custom limit'}</option>
        ${options(choices.filter(r=>compatible(r,state.direction)&&!state.limits.some(x=>x.id===r.id)),'')}
      </select></label>
      <p>Use one plan per service. Add each relevant cap, including hourly and daily quotas. Values stay in this browser.</p>`;
    $('.vl-dir').value=state.direction;
    directory();
    update();
  }
  function update() {
    try {
      result=calculate(state);
      $('.vl-results').innerHTML=resultHTML(result,saved);
    } catch(e) {
      result=null;
      $('.vl-results').innerHTML=`<div class="vl-review" role="alert"><h3>Check your inputs</h3><p>${esc(e.message)}</p></div>`;
    }
    $('.vl-mobile').textContent=result?count(result.planned,'attempt')+' / hour · See results ↓':'Check your inputs ↓';
    for (const key of ['save','export','csv','report','print']) $('[data-action='+key+']').disabled=!result;
  }
  function insert(id,index) {
    if(!id)return;
    const item={id,cap:lookup(id).value,used:0,units:1};
    if(index===undefined && state.limits.length>=maxLimits){say('Remove a limit before adding another.');render();return;}
    if(state.limits.some((l,i)=>l.id===id&&index!==i)){say('That limit is already in your plan.');render();return;}
    if(index===undefined) state.limits.push(item); else state.limits[index]=item;
    render();
    const target=$('#vl-p-'+(index??state.limits.length-1));
    target.focus();
    target.scrollIntoView({block:'center'});
  }
  root.addEventListener('input',e=>{
    const t=e.target;
    if(t.type==='search'){directory();return;}
    if(!t.dataset.key)return;
    say('');
    const obj=t.dataset.index===''?state:state.limits[Number(t.dataset.index)];
    obj[t.dataset.key]=t.value===''?null:t.valueAsNumber;
    update();
  });
  root.addEventListener('change',async e=>{
    const t=e.target;
    // Search already updated on input. Replacing rows on blur swallows the first click.
    if(t.type==='search')return;
    if(t.closest('.vl-filters')){directory();return;}
    say('');
    if(t.type==='select-one' && t.matches('.vl-examples') && t.value){
      const name=t.value;
      t.value='';
      loadPlan(examples[name]);
      say('Loaded example · '+name+'. Check the sample allocations against your account.');
    } else if(t.type==='file'&&t.files[0]){
      try {
        if(t.files[0].size>32000)throw new Error('Use a scenario smaller than 32 KB.');
        loadPlan(JSON.parse(await t.files[0].text()));
        say('Loaded your plan.');
      }catch(err){say('Could not load this plan. '+err.message);}
      t.value='';
    } else if(t.matches('.vl-dir')){
      state.direction=t.value;
      const old=state.limits;
      state.limits=old.filter(l=>compatible(lookup(l.id),state.direction));
      if(state.limits.length!==old.length)say('Removed limits that only apply in the other direction.');
      if(!state.limits.length)state.limits=[{id:'custom-calls',cap:null,used:0,units:1}];
      render();
    } else if(t.hasAttribute('data-replace'))insert(t.value,Number(t.dataset.replace));
    else if(t.matches('.vl-add select'))insert(t.value);
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    say('');
    if(b.dataset.use)return insert(b.dataset.use);
    if(b.hasAttribute('data-remove')){state.limits.splice(Number(b.dataset.remove),1);render();return;}
    switch(b.dataset.action){
      case 'reset':state=editable(defaults);saved=null;render();break;
      case 'save':saved=result;update();say('Plan saved for comparison. Change a limit or the traffic to see the difference.');break;
      case 'restore':state=editable(saved.inputs);saved=null;render();break;
      case 'clear':saved=null;update();break;
      case 'print':window.print();break;
      case 'import':$('[type=file]').click();break;
      case 'export':download('voice-plan.json',JSON.stringify(result.inputs,null,2),'application/json');break;
      case 'report':download('voice-report.md',markdown(result),'text/markdown');break;
      case 'csv':download('voice-checks.csv',csv(result),'text/csv');break;
      case 'data':download('providers.json',JSON.stringify(providers,null,2),'application/json');break;
    }
  });
  render();
  if(location.hash==='#providers')$('#providers').scrollIntoView();
  function loadPlan(input) {
    state=calculate(input).inputs;
    render();
    say('');
  }
  return {loadPlan};
}
