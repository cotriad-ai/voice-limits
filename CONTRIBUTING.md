# Contributing to Voice limits

If your provider changed a limit, open an issue or send a pull request with the provider, product, plan, region, unit, traffic direction, date checked and a public primary source. Include the old value and the new one. Explain which accounts share the allowance and what happens at capacity. Leave out credentials, phone numbers, private dashboards and customer records.

## Updating the registry

1. Edit [data/providers.json](data/providers.json). Use one row per limit. Preserve stable IDs when the same limit changes. Give different products, plans, regions and directions distinct records when their limits differ.
2. Use the [schema](data/schema.json). A numeric value means a documented allocation or ceiling. For a ceiling, start the scope with “Up to” and the number. Use `null` for an account-specific cap. State unresolved exceptions in the notes.
3. Record the date you checked the primary source. Explain any conflicting values, legacy limits or add-ons. A provider's advertised maximum may differ from the default in a new account. Keep temporary bursts separate from base capacity.
4. Run `npm run directory` to regenerate the readable list. Review that diff alongside the JSON. Keep the overview counts in the README current.
5. Run `npm test` and `npm run build` with Node.js 22.12 or newer. Open the offline calculator, filter the directory and add the row to a plan. Verify both directions where relevant.

## Changing the model

Include a worked example with units and a hand calculation. Add tests for the ordinary case, an exact boundary and an exceeded cap. Check that scenario import, CLI JSON, Markdown, CSV and browser results agree. Round capacity down and required units up. Avoid silently treating an unknown cap as zero or unlimited.

## Reviewing a change

Use the smallest change that explains the evidence. Check all affected public links. Review the estimate on a narrow and wide screen. Confirm stale rows are marked or corrected when a provider moves a control. A test against a private account is useful context, but it cannot establish a public default.
