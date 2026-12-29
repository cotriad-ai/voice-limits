import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, defaults, lookup, normalize, ranges } from '../src/model.mjs';

test('default plan separates occupied lines from new starts', () => {
  const result = calculate();
  assert.deepEqual(result.inputs, normalize(defaults));
  assert.equal(result.offeredLoad, 10);
  assert.equal(result.slots, 10);
  assert.equal(result.needed, 13);
  assert.equal(result.maximum, 120);
  assert.equal(result.planned, 96);
  assert.equal(result.shortfall, 24);
  assert.deepEqual(result.bottlenecks, ['vapi-core']);
  assert.deepEqual(result.burst, { requested: 5, within: 1, above: 4, constraints: ['twilio-api'] });
  assert.equal(result.checks[0].extra, 3);
  assert.equal(result.checks[1].extra, 0);
});

test('rounds demand up and capacity down after fitting complete stream pairs', () => {
  const limits = [{ id: 'custom-streams', cap: 10, used: 1, units: 2 }];
  const result = calculate({ attempts: 39, seconds: 300, utilization: 80, limits });
  // Nine free streams fit four calls, which carry 38.4 attempts per hour.
  assert.equal(result.slots, 4);
  assert.equal(result.planned, 38);
  assert.equal(result.needed, 5);
  assert.equal(result.checks[0].required, 11);
  assert.equal(result.checks[0].extra, 1);
  assert.equal(result.burst.above, 1);
  assert.deepEqual(result.coverage, { concurrency: true, cps: false });
});

test('checks minute and second windows independently of occupancy', () => {
  const limits = [
    { id: 'custom-rpm', cap: 32, used: 2, units: 3 },
    { id: 'custom-cps', cap: 2, used: 1 }
  ];
  const result = calculate({ attempts: 601, utilization: 50, burst: 11, limits });
  assert.equal(result.slots, null);
  assert.equal(result.planned, 600);
  assert.equal(result.maximum, 600);
  assert.deepEqual(result.checks.map(r => r.required), [35, 2]);
  assert.deepEqual(result.burst, {
    requested: 11, within: 1, above: 10, constraints: ['custom-rpm', 'custom-cps']
  });
  assert.deepEqual(result.coverage, { concurrency: false, cps: true });
});

test('the remaining daily balance can all be spent this hour, including ties', () => {
  const limits = [
    { id: 'custom-daily', cap: 500, used: 450 },
    { id: 'custom-hourly', cap: 70, used: 20 }
  ];
  const result = calculate({ attempts: 51, limits });
  assert.equal(result.planned, 50);
  assert.equal(result.shortfall, 1);
  assert.deepEqual(result.bottlenecks, ['custom-daily', 'custom-hourly']);
  assert.deepEqual(result.checks.map(r => r.required), [501, 71]);
});

test('an exhausted pool blocks starts even if other pools have room', () => {
  for (const limit of [{ id: 'custom-calls', cap: 0 }, { id: 'custom-daily', cap: 80, used: 80 }]) {
    const result = calculate({ attempts: 20, limits: [{ id: 'vapi-core' }, limit] });
    assert.equal(result.maximum, 0);
    assert.equal(result.planned, 0);
    assert.equal(result.shortfall, 20);
    assert.equal(result.burst.within, 0);
    assert.deepEqual(result.bottlenecks, [limit.id]);
  }
});

test('zero demand needs no new capacity, even on an exhausted account', () => {
  const result = calculate({ attempts: 0, burst: 0, limits: [{ id: 'custom-streams', cap: 2, used: 2 }] });
  assert.equal(result.needed, 0);
  assert.equal(result.shortfall, 0);
  assert.equal(result.checks[0].extra, 0);
  assert.deepEqual(result.burst, { requested: 0, within: 0, above: 0, constraints: [] });
});

test('overrides never change the registry or mutate the original input', () => {
  const input = { limits: [{ id: 'vapi-core', cap: 24, used: 4 }] };
  const before = structuredClone(input);
  const result = calculate(input);
  assert.equal(result.slots, 20);
  assert.deepEqual(input, before);
  assert.equal(lookup('vapi-core').value, 10);
  assert.deepEqual(calculate(result.inputs), result);
});

test('rejects unrecognised inputs and limits that cannot apply', () => {
  for (const input of [
    null, [], { direction: 'both' }, { minutes: 5 }, JSON.parse('{"__proto__":{}}'),
    { limits: [] }, { limits: [null] }, { limits: [{}] }, { limits: Array(13).fill({ id: 'vapi-core' }) },
    { limits: [{ id: 'unknown' }] }, { limits: [{ id: 'custom-calls' }] },
    { limits: [{ id: 'twilio-api', value: 3 }] }, { limits: [{ id: 'vapi-core', used: 11 }] },
    { limits: [{ id: 'vapi-core' }, { id: 'vapi-core' }] },
    { direction: 'inbound', limits: [{ id: 'twilio-api' }] },
    { direction: 'outbound', limits: [{ id: 'telnyx-inbound', cap: 2 }] },
    { direction: 'inbound', limits: [{ id: 'telnyx-inbound' }] }
  ]) assert.throws(() => calculate(input));
});

test('bounds apply to every numeric input without type coercion', () => {
  for (const [key, [min, max]] of Object.entries(ranges)) {
    const scenario = value => Object.hasOwn(defaults, key) ? { [key]: value } :
      { limits: [{ id: 'custom-calls', cap: ranges.cap[1], [key]: value }] };
    for (const value of [min, max]) assert.doesNotThrow(() => calculate(scenario(value)));
    for (const value of [min - 1, max + 1, min + 0.5, String(min), null, true, NaN, Infinity])
      assert.throws(() => calculate(scenario(value)));
  }
});

test('capacity rises with available slots and falls with longer calls', () => {
  for (const utilization of [1, 60, 80, 100]) {
    const estimate = (cap, seconds) => calculate({
      seconds, utilization, limits: [{ id: 'custom-calls', cap }, { id: 'custom-hourly', cap: 400 }]
    });
    for (const seconds of [1, 29, 120, 301, 3600, 86399]) {
      for (let cap = 0; cap <= 25; cap++) {
        const { planned, maximum } = estimate(cap, seconds);
        assert.ok(planned <= maximum);
        assert.ok(planned <= estimate(cap + 1, seconds).planned);
        assert.ok(planned >= estimate(cap, seconds + 1).planned);
      }
    }
  }
});

test('all units consumed at start must fit in the same rate window', () => {
  const limits = [{id:'custom-cps', cap:1, units:2}];
  const result = calculate({attempts:1,limits});
  assert.equal(result.planned,0);
  assert.equal(result.checks[0].required,2);
});
