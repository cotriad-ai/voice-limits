import registry from '../data/providers.json' with { type: 'json' };

export const metrics = Object.freeze({
  calls: 'Concurrent calls', streams: 'Open streams', cps: 'Starts / second',
  rpm: 'Requests / minute', hourly: 'Calls / hour', daily: 'Calls / day'
});
export const providers = registry;
export const choices = [...registry, ...Object.entries(metrics).map(([metric, product]) => ({
  id: 'custom-' + metric, provider: 'Custom', plan: 'Your account', product,
  metric, value: null, direction: 'both', sources: [],
  scope: 'Enter the limit for this pool.', settings: 'Check the allocation on your account.',
  behavior: 'Confirm whether excess traffic waits or fails.'
}))];
const byId = new Map(choices.map(r => [r.id, r]));
export function lookup(id) {
  if (!byId.has(id)) throw new Error('Select a known provider limit.');
  return byId.get(id);
}
export const concurrent = metric => metric === 'calls' || metric === 'streams';
export const defaults = {
  direction: 'outbound', attempts: 120, seconds: 300, utilization: 80, burst: 5,
  limits: [{id: 'vapi-core'}, {id: 'twilio-api'}]
};
export const ranges = {
  attempts: [0, 10000000], seconds: [1, 86400], utilization: [1, 100], burst: [0, 1000000],
  cap: [0, 100000000], used: [0, 100000000], units: [1, 1000]
};
const titles = {attempts: 'Attempts', seconds: 'Duration in seconds', utilization: 'Occupancy',
  burst: 'Starts in one second', cap: 'Account limit', used: 'Already used', units: 'Units per call'};

function number(key, value) {
  const [low, high] = ranges[key];
  if (!Number.isSafeInteger(value) || value < low || value > high)
    throw new Error(titles[key] + ' must be a whole number from ' + low + ' to ' + high + '.');
  return value;
}
function checkKeys(obj, allowed) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) ||
    Object.keys(obj).some(k => !Object.hasOwn(allowed, k))) throw new Error('Invalid scenario or unknown field.');
}
export function normalize(input = {}) {
  checkKeys(input, defaults);
  const out = {...defaults, ...input};
  if (!['inbound','outbound'].includes(out.direction)) throw new Error('Choose inbound or outbound.');
  for (const key of ['attempts','seconds','utilization','burst']) number(key, out[key]);
  if (!Array.isArray(out.limits) || !out.limits.length || out.limits.length > 12)
    throw new Error('Select between 1 and 12 limits.');
  const seen = new Set();
  out.limits = out.limits.map(item => {
    checkKeys(item, {id:1,cap:1,used:1,units:1});
    const {id, used=0, units=1} = item;
    const row = lookup(id);
    if (row.direction !== 'both' && row.direction !== out.direction)
      throw new Error(row.provider + ' ' + row.product + ' only applies to ' + row.direction + ' calls.');
    if (seen.has(id)) throw new Error('The same limit is selected twice.');
    seen.add(id);
    const cap = item.cap === undefined ? row.value : item.cap;
    if (cap === null) throw new Error('Enter the account limit for ' + row.provider + ' ' + row.product + '.');
    number('cap', cap);
    number('units', units);
    if (number('used', used) > cap) throw new Error(row.provider + ' usage exceeds its limit.');
    return {id,cap,used,units};
  });
  return out;
}

// Keep the time windows distinct. Daily caps constrain the *remaining* busy hour
// without assuming calls are evenly distributed through an entire day.
const windows = {cps:3600, rpm:60, hourly:1, daily:1};
export function calculate(input = {}) {
  const inputs = normalize(input);
  const {attempts,seconds,utilization,burst,limits} = inputs;
  const slotSeconds = attempts * seconds;
  const needed = Math.ceil(slotSeconds * 100 / (3600 * utilization));
  const checks = limits.map(({id,cap,used,units}) => {
    const {provider,product,plan,metric,behavior,settings} = lookup(id);
    const held = concurrent(metric);
    const available = cap - used;
    // Each simultaneous call must fit all its streams in the same pool.
    const slots = held ? Math.floor(available / units) : null;
    const raw = held ? slots * 3600 / seconds : Math.floor(available / units) * windows[metric];
    const planned = held ? slots * 3600 * utilization / (100 * seconds) : raw;
    const required = used + (held ? needed * units : Math.ceil(attempts / windows[metric]) * units);
    const startCapacity = Math.floor(available / units);
    return {id,provider,product,plan,metric,cap,used,units,available,slots,required,
      extra: Math.max(0,required - cap), maximum:Math.floor(raw), planned:Math.floor(planned),
      startCapacity, burstExcess:Math.max(0,burst - startCapacity), behavior,settings};
  });
  const minimum = key => Math.min(...checks.map(r => r[key]));
  const matching = (key,n) => checks.filter(r => r[key] === n).map(r => r.id);
  const held = checks.filter(r => r.slots !== null);
  const planned = minimum('planned');
  const startCapacity = minimum('startCapacity');
  return {
    inputs, checks, offeredLoad:slotSeconds / 3600, needed,
    slots:held.length ? Math.min(...held.map(r=>r.slots)) : null,
    maximum:minimum('maximum'), planned, shortfall:Math.max(0,attempts - planned),
    bottlenecks:matching('planned',planned),
    burst:{requested:burst, within:Math.min(burst,startCapacity),
      above:Math.max(0,burst-startCapacity), constraints:checks.filter(r=>r.burstExcess).map(r=>r.id)},
    coverage:{concurrency:held.length > 0, cps:checks.some(r=>r.metric==='cps')}
  };
}
