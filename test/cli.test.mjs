import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { calculate, defaults, providers } from '../src/model.mjs';
import { markdown } from '../src/report.mjs';

const root = new URL('../', import.meta.url);
const example = name => 'examples/' + name + '.json';

function run(args, input = '') {
  const result = spawnSync(process.execPath, ['bin/estimate.mjs', ...args], {
    cwd: root, encoding: 'utf8', input, timeout: 10000
  });
  assert.ifError(result.error);
  return result;
}

function output(args, input) {
  const { status, stdout, stderr } = run(args, input);
  assert.equal(status, 0, stderr);
  assert.equal(stderr, '');
  return stdout;
}

test('the ordinary plan fits both the busy hour and a paced start', () => {
  const result = JSON.parse(output([example('outbound')]));
  assert.equal(result.planned, 96);
  assert.equal(result.shortfall, 0);
  assert.equal(result.needed, 9);
  assert.equal(result.burst.above, 0);
});

test('one occupied inbound channel reduces the six-channel pool to five', () => {
  const result = JSON.parse(output([example('inbound')]));
  assert.equal(result.slots, 5);
  assert.equal(result.planned, 60);
  assert.equal(result.shortfall, 24);
  assert.equal(result.checks[1].extra, 2);
  assert.deepEqual(result.bottlenecks, ['telnyx-inbound']);
});

test('a one-second API burst exceeds the start rate despite spare hourly capacity', () => {
  const result = JSON.parse(output([example('burst')]));
  assert.equal(result.planned, 96);
  assert.equal(result.shortfall, 0);
  assert.deepEqual(result.burst, { requested: 8, within: 1, above: 7, constraints: ['twilio-api'] });
});

test('file, implicit pipe and explicit stdin agree with the module', () => {
  const input = readFileSync(new URL(example('inbound'), root), 'utf8');
  const expected = calculate(JSON.parse(input));
  for (const args of [[], ['-'], [example('inbound')]]) {
    assert.deepEqual(JSON.parse(output(args, input)), expected);
  }
});

test('the help, defaults and provider list work without an input file', () => {
  assert.match(output(['--help']), /--markdown/);
  assert.deepEqual(JSON.parse(output(['--providers'])), providers);
  const scenario = output(['--defaults']);
  assert.deepEqual(JSON.parse(scenario), defaults);
  assert.deepEqual(JSON.parse(output(['-'], scenario)), calculate());
  assert.deepEqual(JSON.parse(output([])), calculate());
});

test('the CLI and browser share a report with the source and burst behaviour', () => {
  const input = readFileSync(new URL(example('burst'), root), 'utf8');
  const report = output(['--markdown', '-'], input);
  assert.equal(report, markdown(calculate(JSON.parse(input))));
  assert.match(report, /96 attempts per hour/);
  assert.match(report, /1 of 8/);
  assert.match(report, /Twilio queues excess calls/);
  assert.ok(report.includes('https://www.twilio.com/docs/voice/api/call-resource'));
});

test('partial scenarios flag missing coverage and distinguish account overrides', () => {
  const rate = markdown(calculate({ limits: [{ id: 'twilio-api', cap: 3 }] }));
  assert.match(rate, /No concurrency limit/);
  assert.match(rate, /3 in place of the published 1/);
  const custom = markdown(calculate({ burst: 0, limits: [{ id: 'custom-calls', cap: 4 }] }));
  assert.match(custom, /No per-second limit/);
  assert.match(custom, /account limit of 4/);
  assert.doesNotMatch(custom, /undefined|null|NaN|https:/);
});

test('input errors go to stderr without a stack trace or partial result', () => {
  for (const [args, input, message] of [
    [['-'], ' ', /empty/],
    [[], '{oops', /Invalid JSON/],
    [['-'], '{"seconds":-1}', /Duration/],
    [['-'], '{"direction":"inbound","limits":[{"id":"twilio-api"}]}', /outbound/],
    [['--defaults', '--markdown'], '', /on its own/],
    [['--providers', '--defaults'], '', /on its own/],
    [['--nonsense'], '', /Unknown option/i],
    [['first.json', 'second.json'], '', /one scenario/],
    [['examples/missing.json'], '', /ENOENT/]
  ]) {
    const { status, stdout, stderr } = run(args, input);
    assert.equal(status, 1);
    assert.equal(stdout, '');
    assert.match(stderr, message);
    assert.doesNotMatch(stderr, /\n\s+at /);
  }
});

test('CLI search selects a plan and excludes incompatible directions', () => {
  const ids = text => JSON.parse(output(['--search', text])).map(row => row.id);
  assert.deepEqual(ids('LiveKit Ship STT'), ['livekit-ship-stt']);
  assert.deepEqual(ids('outbound Vonage CPS'), ['vonage-outbound']);
  assert.deepEqual(ids('inbound Vonage CPS'), []);
  assert.deepEqual(ids('Synthflow CAPS'), ['synthflow-caps']);
  assert.equal(run(['--search', ' ']).status, 1);
  assert.equal(run(['--search', 'AWS', '--markdown']).status, 1);
});

test('documented example files reproduce their planning and burst limits', () => {
  for (const [name, planned, above, first] of [
    ['livekit', 48, 0, 'livekit-build-stt'],
    ['transfers', 144, 2, 'synthflow-concurrency'],
    ['streams', 144, 2, 'aws-transcribe']
  ]) {
    const r = JSON.parse(output([example(name)]));
    assert.equal(r.planned, planned);
    assert.equal(r.burst.above, above);
    assert.deepEqual(r.bottlenecks, [first]);
  }
});
