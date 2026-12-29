import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import rows from '../data/providers.json' with { type: 'json' };
import schema from '../data/schema.json' with { type: 'json' };
import { directory, validate } from '../scripts/directory.mjs';

test('published directory matches the registry and links to every source', () => {
  const output = directory(rows);
  const saved = readFileSync(new URL('../docs/providers.md', import.meta.url), 'utf8');
  assert.equal(saved, output, 'Run npm run directory after editing data/providers.json');
  for (const url of new Set(rows.flatMap(row => row.sources))) {
    assert.ok(output.includes(url), 'Missing source ' + url);
  }
  assert.doesNotMatch(output, /\| undefined \|/);
});

test('schema and records agree on the required fields and units', () => {
  validate(rows);
  assert.deepEqual(Object.keys(schema.items.properties).sort(), [...schema.items.required].sort());
  for (const field of schema.items.required) {
    const incomplete = { ...rows[0] };
    delete incomplete[field];
    assert.throws(() => validate([incomplete]), /fields/);
  }
  assert.throws(() => validate([]), /nonempty/);
  assert.throws(() => validate([{ ...rows[0], extra: 1 }]), /fields/);
  assert.throws(() => validate([rows[0], { ...rows[0], plan: 'Other' }]), /duplicate id/);
  assert.throws(() => validate([rows[0], { ...rows[0], id: 'other' }]), /duplicate limit/);
});

test('rejects malformed evidence and ambiguous values before generating Markdown', () => {
  const url = 'https://example.com/limits';
  for (const [field, cases] of Object.entries({
    id: ['CAPS', 'double--dash', 'bad/id'],
    value: [0, -1, 1.25, '10', Infinity, Number.MAX_SAFE_INTEGER + 1],
    metric: ['minutes'], direction: ['all'], checked: ['2026-02-29', '2026-2-2', 'yesterday'],
    settings: [' ', 'Line\nbreak', null], scope: [42], behavior: [''],
    sources: [[], [url, url], ['http://example.com'], ['https://'], ['https://user:pass@example.com'], [null]]
  })) {
    for (const input of cases) {
      assert.throws(() => directory([{ ...rows[0], [field]: input }]), new RegExp(field));
    }
  }
});

test('renders account-specific limits, ceilings, exceptions and mixed check dates', () => {
  const base = { ...rows[0], value: 12, scope: 'Up to 12 calls. Shared pool.', checked: '2024-02-29' };
  const other = { ...base, id: 'test-other', value: null, plan: 'A | B', scope: 'Shared pool.', checked: '2025-01-01' };
  const output = directory([base, other]);
  assert.match(output, /Up to 12 \|.*2024-02-29/);
  assert.match(output, /Custom \|.*2025-01-01/);
  assert.ok(output.includes('A \\| B'));
  assert.equal(output.split('Shared pool.').length - 1, 1);
});

test('the README tracks the registry, source links and account-specific limits', () => {
  const overview = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const providers = new Set(rows.map(row=>row.provider));
  const sources = new Set(rows.flatMap(row=>row.sources));
  const account = rows.filter(row=>row.value === null).length;
  assert.ok(overview.includes(rows.length+' limits across '+providers.size+' providers'));
  assert.ok(overview.includes(sources.size+' distinct source links'));
  assert.ok(overview.includes((rows.length-account)+' list a number and '+account+' require'));
  for (const name of providers) assert.ok(overview.includes(name), name);
});
