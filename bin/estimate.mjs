#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { calculate, defaults, providers } from '../src/model.mjs';
import { searchProviders } from '../src/calculator.mjs';
import { markdown } from '../src/report.mjs';

const help = `Voice agent capacity calculator · cotriad.ai

voice-limits [--markdown] [scenario.json | -]
voice-limits --defaults | --providers | --search "query" | --help

Estimate call capacity from a JSON file or pipe a scenario to standard input.
Use - to require standard input. Without input, the calculator runs its example.

  --markdown   Write a Markdown report instead of the JSON result
  --defaults   Print a scenario you can edit
  --providers  Print provider records, IDs and source links as JSON
  --search     Filter the registry, e.g. --search "LiveKit Ship STT"
  --help, -h   Show this guide

Set attempts for the busy hour, seconds per attempt, utilization as a percentage
and burst for starts in one second. Each limit accepts an id, account cap,
units already used in its window (used) and units per attempt (units).
Supply cap for any limit with a null value. Custom IDs are custom-calls,
custom-streams, custom-cps, custom-rpm, custom-hourly and custom-daily.

  node bin/estimate.mjs examples/outbound.json
  node bin/estimate.mjs --markdown < examples/inbound.json
`;

function readScenario(file) {
  if (file === undefined && process.stdin.isTTY) return defaults;
  const source = readFileSync(file === '-' || file === undefined ? 0 : file, 'utf8').trim();
  if (!source && file === undefined) return defaults;
  if (!source) throw new Error('The scenario is empty. Use --defaults for an example.');
  try {
    return JSON.parse(source);
  } catch {
    throw new Error('Invalid JSON. Use --defaults for an example.');
  }
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      defaults: { type: 'boolean' },
      providers: { type: 'boolean' },
      search: { type: 'string' },
      markdown: { type: 'boolean' }
    }
  });
  if (values.help) return help;
  if (positionals.length > 1) throw new Error('Pass one scenario file or - for standard input.');
  if (values.search !== undefined) {
    if (positionals.length || values.markdown || values.providers || values.defaults || !values.search.trim())
      throw new Error('Pass --search on its own with a nonempty search term.');
    return JSON.stringify(searchProviders(values.search), null, 2) + '\n';
  }
  if (values.defaults || values.providers) {
    if (positionals.length || values.markdown || (values.providers && values.defaults))
      throw new Error('Use --defaults or --providers on its own.');
    return JSON.stringify(values.defaults ? defaults : providers, null, 2) + '\n';
  }
  const result = calculate(readScenario(positionals[0]));
  return values.markdown ? markdown(result) : JSON.stringify(result, null, 2) + '\n';
}

try {
  process.stdout.write(main());
} catch (error) {
  console.error('voice-limits: ' + error.message);
  process.exitCode = 1;
}
