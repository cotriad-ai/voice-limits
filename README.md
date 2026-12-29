[![Cotriad voice agent capacity calculator showing an example with 96 attempts per hour](assets/voice-limits-cover.png)](https://cotriad.ai/tools/voice-limits)

# Voice agent capacity calculator

How many calls can a voice agent handle at once? How many can it start in the same second? A team can have enough phone lines for the entire hour and still hit a limit in the first second of a campaign.

**[Download the offline calculator](https://github.com/cotriad-ai/voice-limits/releases/latest/download/voice-limits.html)** · [Try the website calculator](https://cotriad.ai/tools/voice-limits) · [Provider directory](docs/providers.md) · [JSON registry](data/providers.json) · [Schema](data/schema.json)

Download the HTML file and open it in a browser. Choose **Examples** to explore six call paths, or enter your own limits. The standalone edition includes the full directory. The marketing site uses a smaller snapshot. Plans containing IDs exclusive to this edition need the standalone app or CLI.

This open-source project from [cotriad.ai](https://cotriad.ai/) pairs a searchable directory with a calculator for inbound and outbound calls. The browser, Node.js CLI and JavaScript library use the same model. You can run them offline without a provider account, API key or package install. The calculator makes no calls and sends no traffic to providers.

## What the directory covers

This edition covers **124 limits across 27 providers** with 69 distinct source links, checked on 29 December 2026. Of these records, 108 list a number and 16 require your own allocation. Each row records the plan, scope, direction, unit, overflow behaviour, settings, check date and source links. A blank allocation in the calculator means you need a number from your account.

| Layer | Providers | What to verify |
| --- | --- | --- |
| Voice agents | Vapi, Retell AI, ElevenLabs, Bolna, Bland AI, LiveKit, Synthflow, Smallest AI, Cartesia | Shared lines, reserved capacity, queueing, paid burst and hourly or daily quotas |
| Calling | Twilio, Telnyx, Plivo, Exotel, Vonage, SignalWire, Bandwidth, Sinch, AWS (Connect and Chime SDK) | Active call legs, route, account type, region and new starts per second |
| Speech and realtime sessions | Deepgram, Microsoft Azure, Sarvam AI, AWS (Transcribe), Google Cloud, LiveKit, AssemblyAI, Cartesia, Gladia, Rev AI, Soniox, Speechmatics | Open streams per call, shared endpoints and new requests per minute |

One call can use several independent pools. Include only the services you provision on its path. A managed platform may supply its own speech service. In that case, an unrelated personal speech API quota tells you nothing about the call.

## Try a call path

Choose a preset in **Examples**, or pass its JSON file to the CLI. These examples use illustrative traffic. Replace the sample allocations with your own.

| Scenario | What to check | Result with the supplied inputs |
| --- | --- | --- |
| [Shared speech model](examples/livekit.json) | [LiveKit](https://docs.livekit.io/deploy/admin/quotas-and-limits/) has separate pools for the agent and each speech model. Two other sessions occupy STT connections. | Three free STT streams allow 48 three-minute attempts per hour at 80% occupancy. |
| [Warm transfers](examples/transfers.json) | Reserve two of four outbound starts per second for [Synthflow warm transfers](https://docs.synthflow.ai/concurrency). | The 120-attempt hour fits, but only two of four new dials fit in the first second. |
| [Two streams per call](examples/streams.json) | Start two [Amazon Transcribe](https://docs.aws.amazon.com/general/latest/gr/transcribe.html) streams per [Bandwidth](https://dev.bandwidth.com/docs/voice/programmable-voice/rateLimits/) call, with one stream already in use. | Twelve complete pairs support 144 attempts per hour. Five of seven simultaneous starts fit. |

**Read the scope before combining limits.** A provider can count a socket, a speech generation, an API start or an active call. Use one duration per run. When a speech stream lasts for only a short part of each call, run that pool separately using its measured duration and burst size. A pacing ceiling may exceed the contracted rate. For a shared pool, reserve other traffic with `used`.

## Build from source

Use Node.js 22.12 or newer. From the project root, run the tests and build the standalone calculator.

```sh
git clone https://github.com/cotriad-ai/voice-limits.git
cd voice-limits
npm test
npm run build
```

Open **`dist/voice-limits.html`** in a browser. All code, fonts, data and license notices are inside that file. For development, run `npm start` and visit [localhost:4174](http://localhost:4174). The source `index.html` uses ES modules and needs a server.

1. Pick the direction. Count all attempts, including retries, in the busiest hour. Use the time each attempt holds a slot, including setup and ringing where applicable.
2. Enter your occupancy target. The example uses 80% to leave room for variation. Choose a figure that matches your service requirements.
3. Replace the example limits with the relevant plan and route. Add separate limits for other services or caps on that same path. Enter your actual allocations and other usage. A custom limit needs a value, and zero means no capacity.
4. Check the busy-hour result and test a separate one-second burst. Expand each provider's notes to see what happens at the limit.
5. Select **Compare plan** before changing a value. Restore or clear the saved comparison during the session. Save the scenario as JSON to reopen it, export checks as CSV or download a Markdown report with sources. Reloading clears the comparison.

## Worked example

Suppose you expect 120 outbound attempts in one hour, each holding a line for five minutes. Vapi Core includes ten concurrent lines on its [current plan](https://docs.vapi.ai/billing/pricing-and-success-packages). Assume one line per attempt and no other traffic. A separate [Twilio Calls API](https://www.twilio.com/docs/voice/api/call-resource) limit allows one outbound start per second. This is an illustrative route. Confirm which API actually originates your calls.

| Question | Calculation | Answer |
| --- | --- | --- |
| How many lines stay busy on average? | 120 × 300 seconds ÷ 3,600 | 10 |
| How many lines keep occupancy at or below 80%? | Round 10 ÷ 0.8 up | 13 |
| What can ten lines carry at this target? | 10 × 3,600 × 0.8 ÷ 300 | 96 attempts/h |
| What if five requests arrive in the same second? | One available API start in the first second | Four requests above the start rate |

Adding three lines addresses the hourly target. You still need to pace those five starts. Twilio queues excess Calls API requests, while its [SIP termination](https://www.twilio.com/docs/sip-trunking/cps-trunk-termination) can reject them. The calculator reports the excess separately from any actual failed calls.

## Use the CLI

```sh
node bin/estimate.mjs --defaults
node bin/estimate.mjs --providers
node bin/estimate.mjs --search "LiveKit Ship STT"
node bin/estimate.mjs --search "outbound CPS"
node bin/estimate.mjs --markdown examples/streams.json
node bin/estimate.mjs examples/outbound.json
node bin/estimate.mjs --markdown examples/burst.json
node bin/estimate.mjs --markdown < examples/inbound.json
echo '{"attempts":240,"limits":[{"id":"plivo-in-pro"},{"id":"plivo-in-pro-cps"}]}' | node bin/estimate.mjs -
```

Search works offline and returns matching rows as JSON. It combines terms in any order and accepts CPS, RPM, inbound and outbound.

The default output is JSON. A file or standard input must contain a single scenario. The CLI rejects unknown fields and invalid numbers with exit code 1. Pass `result.inputs` to repeat a calculation. It includes the numeric caps used in the estimate, so a future change to a published allocation won't silently change that number. Keep the registry version with any historical report.

The [outbound example](examples/outbound.json) fits the planned hour. In the [burst example](examples/burst.json), seven of eight starts exceed the first second's allowance at the same hourly load. The [inbound example](examples/inbound.json) has six channels, one already occupied. The remaining five support 60 four-minute attempts per hour at 80% occupancy.

## Use the model in JavaScript

```js
import { calculate } from './src/model.mjs';

const result = calculate({
  direction: 'outbound',
  attempts: 120, seconds: 300, utilization: 80, burst: 5,
  limits: [{ id: 'vapi-core' }, { id: 'twilio-api' }]
});
console.log(result.needed, result.planned, result.burst.above); // 13 96 4
```

To embed the browser tool, load `src/calculator.css`, import `mountCalculator` from `src/calculator.mjs` and call it with an empty element. The [standalone page](index.html) includes a complete example. Keep `data/providers.json` next to the `src` directory and serve JSON with the correct MIME type. The browser must support JSON module imports, or use the offline build.

### Scenario fields

| Field | Default | Range or meaning |
| --- | --- | --- |
| `direction` | outbound | `inbound` or `outbound`. Supply matching limits when changing direction. |
| `attempts` | 120 | 0–10,000,000 attempts over one busy hour |
| `seconds` | 300 | 1–86,400 seconds of occupancy per attempt |
| `utilization` | 80 | 1–100% of the remaining concurrent capacity |
| `burst` | 5 | 0–1,000,000 attempted starts in a separate one-second test |
| `limits` | Vapi Core and Twilio Calls API | 1–12 unique limit IDs. Each item can include `cap`, `used` and `units`. |

All numeric inputs are whole numbers. `cap` overrides the registry value. `used` defaults to zero and subtracts traffic on the same pool in the same units. For a daily quota enter calls already spent or reserved today. For CPS enter starts per second used by other traffic. Both fields accept 0–100,000,000 with `used ≤ cap`. `units` is the number of resources used together per attempt, from 1 to 1,000. For example, two simultaneous transcription streams use two units.

Use `custom-calls`, `custom-streams`, `custom-cps`, `custom-rpm`, `custom-hourly` or `custom-daily` with an explicit `cap` for a private agreement. Each selected ID checks one limit. Add both the rate and concurrent cap if both apply. Choosing one row does not automatically apply every limit on the plan.

### How capacity is calculated

- **Concurrent pools.** Divide free units by units per attempt and round down to whole slots. Multiply by 3,600 and the occupancy fraction, divide by duration and round down. Required capacity rounds up before multiplying by units per attempt.
- **Rate windows.** Fit whole starts into each second or minute, then multiply by 3,600 or 60 respectively. This assumes the units needed at start all fall in the same window.
- **Hourly and daily caps.** The busy hour can spend the entire remaining balance, with no quota reset during the hour. Reserve any allowance needed later under `used`.
- **Combined result.** The smallest selected allowance sets `planned`. `maximum` repeats the calculation at full occupancy. `bottlenecks` includes ties. `checks` shows each required cap including other usage, the shortfall in provider units and the excess starts.
- **One-second test.** Start with free slots idle and unused rate allowances available. `burst.above` counts attempts beyond the tightest selected constraint. `coverage` reports whether the plan includes concurrency and CPS. A missing limit remains unknown.

## Before a real launch

The estimate describes steady traffic with a single average duration. It cannot predict blocking probability, queue times, successful conversations or a service level. Keep paid burst, account-specific exceptions, retries, transfers, carrier routing, model token quotas and temporary throttling in mind. A provider may change a limit after the listed check date.

Compare the result with timestamped starts and ends from a representative busy period. Count concurrent legs, measure starts in the hottest second and check the provider's rejection or queue records. Use a staging environment to verify the normal path and one over-capacity case before changing production traffic.

For a separate cost estimate, use the [AI agent TCO calculator](https://cotriad.ai/tools/ai-agent-tco).

## Contributing and license

Read [CONTRIBUTING.md](CONTRIBUTING.md) to add a source, correct a limit or propose a model change. The [MIT license](LICENSE) covers the project code and original directory content. Provider names and logos belong to their owners. Replace cotriad.ai branding in redistributed tools that use a different identity. The bundled fonts retain their [Inter](assets/inter-OFL.txt), [Red Hat Display](assets/redhatdisplay-OFL.txt) and [JetBrains Mono](assets/jetbrainsmono-OFL.txt) licenses.
