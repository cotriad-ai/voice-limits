import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import schema from '../data/schema.json' with { type: 'json' };

const { properties, required } = schema.items;
const units = {
  calls: 'Simultaneous calls', streams: 'Open streams', cps: 'Starts/s (CPS)',
  rpm: 'Requests/min', hourly: 'Calls/hour', daily: 'Calls/day'
};

// Check the directory contract without a build dependency. The two uniqueness
// rules and the calendar-date check also apply to raw contributions.
export function validate(rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error('Expected a nonempty array');
  const ids = new Set();
  const limits = new Set();
  for (const [index, row] of rows.entries()) {
    function check(ok, field) {
      if (!ok) throw Error(`Record ${index + 1} (${row?.id ?? '?'}): invalid or duplicate ${field}`);
    }
    check(row && typeof row === 'object' && !Array.isArray(row), 'record');
    check(required.every(key => Object.hasOwn(row, key)) && Object.keys(row).length === required.length, 'fields');
    for (const [key, spec] of Object.entries(properties)) {
      const value = row[key];
      if (spec.enum) check(spec.enum.includes(value), key);
      if (spec.pattern || spec.$ref) {
        check(typeof value === 'string' && new RegExp(spec.pattern ?? schema.$defs.text.pattern).test(value), key);
      }
    }
    const time = Date.parse(row.checked);
    check(Number.isFinite(time) && new Date(time).toISOString().startsWith(row.checked), 'checked');
    check(row.value === null || (Number.isSafeInteger(row.value) && row.value >= properties.value.minimum), 'value');
    check(Array.isArray(row.sources) && row.sources.length && new Set(row.sources).size === row.sources.length, 'sources');
    for (const url of row.sources) {
      check(typeof url === 'string' && new RegExp(properties.sources.items.pattern).test(url) && URL.canParse(url), 'sources');
    }
    const key = JSON.stringify([row.provider, row.product, row.plan, row.metric, row.direction]);
    check(!ids.has(row.id), 'id');
    check(!limits.has(key), 'limit');
    ids.add(row.id);
    limits.add(key);
  }
}

const unique = items => Array.from(new Set(items));
const escape = str => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replace(/([\\|`*\[\]])/g, '\\$1');
const line = cells => '| ' + cells.join(' | ') + ' |';
const docs = sources => sources.map((url, i) => `[Source ${i + 1}](<${url}>)`).join(' · ');

function section(provider, rows, showDates) {
  const sharedProduct = rows.every(r => r.product === rows[0].product);
  const sharedDocs = rows.every(r => JSON.stringify(r.sources) === JSON.stringify(rows[0].sources));
  const lines = [`## ${escape(provider)}`, ''];
  if (sharedProduct) lines.push(escape(rows[0].product), '');

  // Keep every exception tied to the rows it qualifies. Print each sentence
  // once, grouping sentences that apply to exactly the same set of rows.
  const sentences = rows.map(r => [r.scope, r.behavior, r.settings].flatMap(t => t.split(/(?<=\.) (?=[A-Z])/)));
  const burst = /^Paid burst allows up to (\d+) total calls on this plan\.$/;
  const totals = sentences.map(parts => parts.find(s => burst.test(s))?.match(burst)[1]);
  const showBurst = totals.every(Boolean);
  const groups = new Map();
  for (const s of unique(sentences.flat())) {
    if (showBurst && burst.test(s)) continue;
    const applies = sentences.map(parts => parts.includes(s));
    const key = applies.join();
    if (!groups.has(key)) groups.set(key, { applies, text: [] });
    groups.get(key).text.push(escape(s));
  }
  const common = [...groups.values()].find(g => g.applies.every(Boolean));
  const notes = [...groups.values()].filter(g => g !== common);
  const headers = [...(sharedProduct ? [] : ['Product']), 'Plan', 'Direction', 'Metric', 'Limit'];
  if (showBurst) headers.push('With paid burst, up to');
  if (notes.length) headers.push('Notes');
  if (showDates) headers.push('Checked');
  if (!sharedDocs) headers.push('Evidence');
  lines.push(line(headers), line(headers.map(() => '---')));
  for (const [i, row] of rows.entries()) {
    const ceiling = /\bup to (\d+)\b/i.exec(row.scope);
    const prefix = ceiling && Number(ceiling[1]) === row.value ? 'Up to ' : '';
    const limit = row.value === null ? 'Custom' : prefix + row.value.toLocaleString('en-US');
    const cells = [...(sharedProduct ? [] : [escape(row.product)]), escape(row.plan), row.direction, units[row.metric], limit];
    if (showBurst) cells.push(totals[i]);
    if (notes.length) cells.push(notes.flatMap((n, j) => n.applies[i] ? [j + 1] : []).join(', ') || '—');
    if (showDates) cells.push(row.checked);
    if (!sharedDocs) cells.push(docs(row.sources));
    lines.push(line(cells));
  }
  if (common) lines.push('', common.text.join(' '));
  if (notes.length) lines.push('', ...notes.map((note, i) => `${i + 1}. ${note.text.join(' ')}`));
  if (sharedDocs) lines.push('', docs(rows[0].sources));
  return lines.join('\n');
}

export function directory(rows) {
  validate(rows);
  const providers = Map.groupBy(rows, r => r.provider);
  const dates = unique(rows.map(r => r.checked));
  const checked = dates.length === 1 ? 'Sources checked on ' + dates[0] + '.' : 'Check dates appear beside each limit.';
  const sections = [...providers.keys()].sort().map(p => section(p, providers.get(p), dates.length > 1));
  return [
    '<a href="https://cotriad.ai/"><img src="../assets/cotriad-logo.svg" width="146" alt="cotriad.ai"></a>',
    '# Voice provider limits',
    `${providers.size} providers · ${rows.length} limits · ${checked}`,
    'Check how many calls can stay open and how quickly new ones can start. A carrier may count several SIP requests for one dial. Speech services can count streams or connection attempts separately.',
    'Use your account settings for planning. **Custom** means the number depends on the account or agreement. **Up to** marks a published ceiling. A limit for both directions can apply to a shared pool. Check the notes before combining traffic.',
    '[Open the calculator](https://cotriad.ai/tools/voice-limits) · [Source data](../data/providers.json) · [JSON Schema](../data/schema.json)',
    ...sections,
    '<!-- Generated from data/providers.json with npm run directory. -->\n'
  ].join('\n\n');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = JSON.parse(readFileSync(new URL('../data/providers.json', import.meta.url), 'utf8'));
  writeFileSync(new URL('../docs/providers.md', import.meta.url), directory(rows));
}
