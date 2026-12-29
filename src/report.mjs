import { lookup, metrics } from './model.mjs';

export function markdown(result) {
  const { inputs, checks, planned, maximum, shortfall, needed, slots, burst, coverage } = result;
  const { direction, attempts, seconds, utilization } = inputs;
  const count = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's');
  const title = id => {
    const row = lookup(id);
    return row.provider + ' ' + row.product + ' (' + row.plan + ')';
  };
  const names = ids => ids.map(id => {
    const row = lookup(id);
    return row.product === metrics[row.metric] ? title(id) : title(id) + ' · ' + metrics[row.metric];
  }).join(', ');
  const lines = [
    '# Voice capacity estimate · cotriad.ai',
    '',
    'The plan calls for **' + count(attempts, direction + ' attempt') + '** in the busiest hour. ' +
      'Each attempt lasts ' + count(seconds, 'second') + '. Target occupancy is ' + utilization + '%.',
    '',
    '## Busy hour',
    '',
    '- Planned capacity is **' + count(planned, 'attempt') + ' per hour**. At full occupancy the ceiling is ' + maximum + '.',
    shortfall ? '- The target exceeds planned capacity by **' + count(shortfall, 'attempt') + '**.' :
      '- The plan leaves room for ' + count(planned - attempts, 'more attempt') + ' at this duration.',
    '- The target requires ' + count(needed, 'concurrent slot') + '. ' +
      (slots === null ? 'No concurrency limit was supplied.' : 'Other usage leaves ' + slots + ' available.'),
    '- The lowest hourly capacity comes from ' + names(result.bottlenecks) + '.',
    '',
    '## One-second burst',
    '',
    burst.requested === 0 ? 'No starts to check.' :
      'The estimate puts **' + burst.within + ' of ' + count(burst.requested, 'start') + '** within the selected limits.' +
      (burst.above ? ' The burst exceeds capacity by **' + count(burst.above, 'start') +
        '**. Check ' + names(burst.constraints) + '.' : ''),
    ''
  ];
  if (!coverage.cps) lines.push('No per-second limit was supplied. Check the provider’s burst rules before launch.', '');
  lines.push(
    '## Limits to verify',
    '',
    '| Limit | Unit | Cap | Used | Units per attempt | Needed in total | Extra needed | Planned attempts/h |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...checks.map(r => '| ' + [title(r.id), metrics[r.metric], r.cap, r.used, r.units, r.required, r.extra, r.planned].join(' | ') + ' |'),
    '',
    'The required cap includes other usage. It covers the hourly target with steady pacing. Check the burst separately.',
    ''
  );
  for (const check of checks) {
    const row = lookup(check.id);
    lines.push('### ' + names([check.id]), '');
    if (row.value === null) {
      lines.push('This scenario uses an account limit of ' + check.cap + '.', '');
    } else if (row.value !== check.cap) {
      lines.push('This scenario uses ' + check.cap + ' in place of the published ' + row.value + '.', '');
    }
    if (row.sources.length) lines.push(row.scope, '');
    lines.push(check.behavior + ' ' + check.settings, '');
    if (row.sources.length) {
      const links = row.sources.map((url, i) => '[Source ' + (i + 1) + '](' + url + ')');
      lines.push('Checked ' + row.checked + ' · ' + links.join(' · '), '');
    }
  }
  lines.push(
    '## Assumptions',
    '',
    'These estimates use the limits entered here. Check your account for shared pools, overrides and other traffic. ' +
    'Each attempt holds its slots for the stated duration. The hourly estimate spreads requests evenly. ' +
    'The burst check counts all requests for each attempt at once.' +
    (checks.some(r => r.metric === 'daily') ? ' This hour can use the full remaining daily allowance.' : ''),
    '',
    'An attempt can wait in a queue or fail. The estimate does not predict completed calls or waiting time.',
    ''
  );
  return lines.join('\n');
}
