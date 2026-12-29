import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mountCalculator } from '../src/calculator.mjs';
import { providers } from '../src/model.mjs';

// Exercise the mounted controller without a browser dependency. Only the root
// receives listeners, so each interaction supplies the relevant event target.
function calculator() {
  const handlers = {};
  const elements = new Map();
  const find = selector => {
    if (!elements.has(selector)) elements.set(selector, { value: '', focus() {}, scrollIntoView() {} });
    return elements.get(selector);
  };
  const root = {
    classList: { add() {} },
    querySelector: find,
    addEventListener(type, handler) { handlers[type] = handler; }
  };
  const previous = globalThis.location;
  try {
    globalThis.location = { hash: '' };
    mountCalculator(root);
  } finally {
    if (previous === undefined) delete globalThis.location;
    else globalThis.location = previous;
  }
  return {
    find,
    get results() { return find('.vl-results').innerHTML; },
    get form() { return find('.vl-form').innerHTML; },
    get list() { return find('.vl-list').innerHTML; },
    search(query, metric = '', direction = '') {
      find('[type=search]').value = query;
      find('.vl-filters select').value = metric;
      find('.vl-filters select:last-child').value = direction;
      handlers.input({ target: { type: 'search' } });
      return [...this.list.matchAll(/data-use="([^"]+)"/g)].map(match => match[1]);
    },
    blurSearch() {
      return handlers.change({ target: { type: 'search', closest: () => true } });
    },
    input(key, value, index = '') {
      handlers.input({ target: { dataset: { key, index }, value: String(value), valueAsNumber: value } });
    },
    click(dataset) {
      const button = { dataset, hasAttribute: name => name === 'data-remove' && 'remove' in dataset };
      handlers.click({ target: { closest: () => button } });
    },
    load(scenario) {
      const file = { text: async () => JSON.stringify(scenario) };
      return handlers.change({ target: { type: 'file', files: [file], closest: () => null } });
    }
  };
}

test('search combines provider, plan, product, direction and metric terms with filters', () => {
  const app = calculator();
  assert.deepEqual(app.search('  CORE   vApi '), ['vapi-core']);
  assert.deepEqual(app.search('Twilio SIP', 'cps'), ['twilio-sip']);
  assert.deepEqual(app.search('Twilio SIP', 'cps', 'inbound'), []);
  assert.deepEqual(app.search('Plivo India', 'calls'), ['plivo-in-pro', 'plivo-in-enterprise']);
  assert.deepEqual(app.search('Telnyx inbound'), ['telnyx-inbound']);
  assert.deepEqual(app.search('Bland build calls per day'), ['bland-build-daily']);
  for (const [metric, term] of [['cps', 'calls per second'], ['rpm', 'requests per minute']]) {
    const expected = providers.filter(row => row.metric === metric).map(row => row.id);
    assert.deepEqual(app.search(metric.toUpperCase()), expected);
    assert.deepEqual(app.search(term), expected);
  }
});

test('leaving search keeps the clicked directory row in place', async () => {
  const app = calculator();
  app.search('twilio');
  let replacements = 0;
  Object.defineProperty(app.find('.vl-list'), 'innerHTML', { set() { replacements++; } });
  await app.blurSearch();
  assert.equal(replacements, 0);
});

test('hourly and burst results distinguish each quota for the same provider plan', async () => {
  const app = calculator();
  const limits = ['bland-start', 'bland-start-hourly', 'bland-start-daily'].map(id => ({ id }));
  await app.load({ limits, burst: 110, seconds: 60 });
  assert.match(app.results, /Bland AI · Start · Calls \/ hour \+ Bland AI · Start · Calls \/ day set the planning limit/);
  assert.match(app.results, /Bland AI · Start · Concurrent calls, Bland AI · Start · Calls \/ hour, Bland AI · Start · Calls \/ day/);
  assert.match(app.form, /aria-label="Remove Bland AI · Start · Calls \/ day"/);
});

test('the smallest positive traffic estimate stays visible and rounds up to one slot', () => {
  const app = calculator();
  app.input('attempts', 1);
  app.input('seconds', 1);
  assert.match(app.results, /1 attempt × 1 second ÷ 3,600 ≈ 0\.000278 occupied slots/);
  assert.match(app.results, /round up to get 1 slot\./);
  app.input('attempts', 0);
  assert.match(app.results, /0 attempts × 1 second ÷ 3,600 = 0 occupied slots/);
});

test('invalid usage disables exports, and comparison restores the original account limits', () => {
  const app = calculator();
  app.click({ action: 'save' });
  app.input('used', 11, '0');
  assert.equal(app.find('.vl-mobile').textContent, 'Check your inputs ↓');
  assert.match(app.results, /Vapi usage exceeds its limit/);
  assert.equal(app.find('[data-action=export]').disabled, true);
  app.input('cap', 24, '0');
  assert.equal(app.find('[data-action=export]').disabled, false);
  assert.match(app.results, /\+28 attempts\/h vs saved plan \(96\/h\)/);
  app.click({ action: 'restore' });
  assert.match(app.results, /<strong>96<\/strong>/);
  assert.doesNotMatch(app.results, /vs saved plan/);
});

test('at twelve limits neither control offers a thirteenth until a limit is removed', async () => {
  const app = calculator();
  const limits = providers.filter(row => row.direction === 'both' && row.value !== null)
    .slice(0, 12).map(({ id }) => ({ id }));
  await app.load({ limits });
  assert.match(app.form, /<select aria-label="Add another limit" disabled>/);
  assert.match(app.list, /data-use="twilio-sip" disabled>Remove a limit first/);
  app.click({ use: 'twilio-sip' });
  assert.equal(app.form.match(/data-replace=/g).length, 12);
  app.click({ remove: '0' });
  assert.doesNotMatch(app.form, /<select aria-label="Add another limit" disabled>/);
  assert.match(app.list, /data-use="twilio-sip"\s*>Add to calculator/);
  app.click({ use: 'twilio-sip' });
  assert.equal(app.form.match(/data-replace=/g).length, 12);
  assert.match(app.list, /data-use="twilio-sip" disabled>In your plan/);
});
