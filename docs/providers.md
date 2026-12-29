# Voice provider limits

12 providers · 59 limits · Sources checked on 2026-12-29.

Check how many calls can stay open and how quickly new ones can start. A carrier may count several SIP requests for one dial. Speech services can count streams or connection attempts separately.

Use your account settings for planning. **Custom** means the number depends on the account or agreement. **Up to** marks a published ceiling. A limit for both directions can apply to a shared pool. Check the notes before combining traffic.

[Source data](../data/providers.json) · [JSON Schema](../data/schema.json)

## Bland AI

Voice calls

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Start | both | Simultaneous calls | 10 | 1 |
| Start | both | Calls/hour | 100 | 2 |
| Start | both | Calls/day | 100 | 3 |
| Build | both | Simultaneous calls | 50 | 1 |
| Build | both | Calls/hour | 1,000 | 2 |
| Build | both | Calls/day | 2,000 | 3 |

Plan limit. Confirm whether inbound and outbound calls count towards the same cap. Bland lists this cap without specifying whether excess calls wait or fail.

1. Check your plan and the hourly and daily caps before increasing concurrency.
2. Check how many calls you have left this hour and confirm when the allowance resets.
3. Check how many calls you have left today and confirm when the allowance resets.

[Source 1](<https://www.bland.ai/pricing>) · [Source 2](<https://www.bland.ai/ai-answering-service/inbound-answering-service>)

## Bolna

Voice calls

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Pay-as-you-go | both | Simultaneous calls | Up to 10 | 1, 2 |
| Pilot | both | Simultaneous calls | Up to 25 | 2, 3 |
| Enterprise | both | Simultaneous calls | Custom | 4 |

Excess outbound calls wait for a slot. Ask Bolna what happens to inbound calls at capacity.

1. Plan lists up to 10 simultaneous calls. Bolna says paid outbound limits can rise with usage. Check your current account allowance before dialling.
2. Confirm which calls share the account limit.
3. Plan lists up to 25 simultaneous calls. Confirm your current limit with your pilot contact.
4. Negotiated account limit. Confirm which calls share it. Check your agreement or ask your account manager for the current limit.

[Source 1](<https://www.bolna.ai/pricing>) · [Source 2](<https://www.bolna.ai/ai-outbound-calling>)

## Deepgram

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Voice Agent API | Pay as you go | both | Open streams | Up to 45 | 1 | [Source 1](<https://developers.deepgram.com/reference/api-rate-limits>) · [Source 2](<https://developers.deepgram.com/docs/voice-agent-errors-warnings>) |
| Nova-3 streaming STT | Pay as you go | both | Open streams | Up to 150 | 2, 3, 4 | [Source 1](<https://developers.deepgram.com/reference/api-rate-limits>) · [Source 2](<https://developers.deepgram.com/docs/errors>) |
| Flux streaming STT | Pay as you go | both | Open streams | Up to 150 | 2, 4, 5 | [Source 1](<https://developers.deepgram.com/reference/api-rate-limits>) · [Source 2](<https://developers.deepgram.com/docs/errors>) |
| Aura-2 streaming TTS | Pay as you go | both | Open streams | Up to 45 | 4, 6 | [Source 1](<https://developers.deepgram.com/reference/api-rate-limits>) · [Source 2](<https://developers.deepgram.com/docs/errors>) |

Check the endpoint and project with sales. Secondary self-serve projects allow only one stream.

1. Up to 45 open agent connections per endpoint on the primary project. All keys share the pool. Deepgram specifies no overflow action here. It closes each session at two hours.
2. Up to 150 streams per endpoint on the primary project.
3. Diarization and other features can lower the limit.
4. Deepgram documents HTTP 429 for excess requests. Back off before retrying.
5. Combined services can lower the limit.
6. Up to 45 streams per endpoint on the primary project. REST has a separate limit.

## ElevenLabs

ElevenAgents

| Plan | Direction | Metric | Limit | With paid burst, up to |
| --- | --- | --- | --- | --- |
| Free | both | Simultaneous calls | 4 | 12 |
| Starter | both | Simultaneous calls | 6 | 18 |
| Creator | both | Simultaneous calls | 10 | 30 |
| Pro | both | Simultaneous calls | 20 | 60 |
| Scale | both | Simultaneous calls | 30 | 90 |
| Business | both | Simultaneous calls | 40 | 120 |

Workspace capacity before paid burst. A lower limit on the agent can restrict calls sooner. Eligible inbound calls queue when enabled. Otherwise they fail at capacity. Outbound calls need a free slot. Check Security → Limits on the agent for queueing and burst.

[Source 1](<https://elevenlabs.io/pricing/agents>) · [Source 2](<https://elevenlabs.io/docs/eleven-agents/guides/burst-pricing>) · [Source 3](<https://elevenlabs.io/docs/eleven-agents/guides/call-queueing>)

## Exotel

Voice API

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Starter | outbound | Simultaneous calls | 10 | 1 |
| Growth | outbound | Simultaneous calls | 30 | 1 |
| Enterprise | outbound | Simultaneous calls | Custom | 2 |

Confirm how inbound traffic affects your allocation. Exotel may queue a new call or reject it with a busy signal. Check Dashboard > Settings > Account Details. Ask your account manager about capacity increases.

1. Default for calls placed on this account.
2. Your agreement sets the limit.

[Source 1](<https://developer.exotel.com/docs/faqs/voice-faqs>)

## Microsoft Azure

| Product | Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- | --- |
| Real-time speech to text | Standard S0 | both | Open streams | 100 | 1 |
| Voice Live | Standard S0 | both | Requests/min | 100 | 2 |

1. Per Speech resource, base model endpoint. Speech recognition and speech translation share this pool. HTTP 429 can occur even below the quota while capacity scales. Increase traffic gradually. Check Monitoring > Metrics on your Speech resource. Count translation traffic too. Ask support for a higher quota.
2. New connections per minute per Speech resource. The underlying model has its own quota. Azure sets no separate limit on simultaneous sessions. Each session lasts up to 60 minutes. Request an increase in Voice Live connections per minute through Azure support.

[Source 1](<https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits>)

## Plivo

Voice API and SIP Trunking

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| India · Professional | both | Simultaneous calls | 50 | 1, 2 |
| India · Professional | outbound | Starts/s (CPS) | 2 | 1, 3 |
| India · Enterprise | both | Simultaneous calls | Custom | 1, 2 |
| India · Enterprise | outbound | Starts/s (CPS) | Custom | 1, 3 |
| US · Free Tier | both | Simultaneous calls | 2 | 2, 4 |
| US · Free Tier | outbound | Starts/s (CPS) | 1 | 3, 4 |
| US · Professional under $100 | both | Simultaneous calls | 5 | 2, 4 |
| US · Professional under $100 | outbound | Starts/s (CPS) | 1 | 3, 4 |
| US · Professional $100 to $500 | both | Simultaneous calls | 10 | 2, 4 |
| US · Professional $100 to $500 | outbound | Starts/s (CPS) | 2 | 3, 4 |
| US · Professional above $500 | both | Simultaneous calls | 25 | 2, 4 |
| US · Professional above $500 | outbound | Starts/s (CPS) | 2 | 3, 4 |
| US · Enterprise | both | Simultaneous calls | 50 | 2, 4 |
| US · Enterprise | outbound | Starts/s (CPS) | 2 | 3, 4 |
| All regions | inbound | Starts/s (CPS) | 10 | 5 |

Check Organization settings → Account limits. Review concurrent usage under Logs → Voice → Export.

1. India data region. Check separate capacity for 140, 1600 and 1601 series numbers.
2. Count every active PSTN leg, including setup, across both products. At capacity, the API rejects new calls (403) or drops queued calls at dial time (5030). SIP rejects with 5190.
3. Both products share the outbound rate. The Voice API queues extra requests. SIP Trunking rejects excess starts with 5180.
4. US data region accounts from 1 Oct 2026. Professional tiers use lifetime Voice and SIP spend. Earlier accounts have custom limits.
5. Per account. Plivo also counts calls from SIP and Browser SDK endpoints as inbound requests. Plivo rejects calls above this rate.

[Source 1](<https://www.plivo.com/docs/voice/concepts/account-limits>)

## Retell AI

Voice calls

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Pay-as-you-go | both | Simultaneous calls | 20 |

Workspace default across inbound, outbound and web calls. Inbound reservations reduce outbound and web capacity. Inbound waits up to about 40 s before fallback or disconnect. Direct outbound needs burst to exceed base. Batch and Dialer wait. Check Settings → Limits for route CPS, reserves and paid burst. Burst caps at the lower of 3× base and base + 300.

[Source 1](<https://docs.retellai.com/deploy/concurrency>)

## Sarvam AI

| Product | Plan | Direction | Metric | Limit |
| --- | --- | --- | --- | --- |
| Realtime STT WebSocket | Pay as you go | both | Requests/min | 150 |
| Bulbul v3 and v4 Flash TTS WebSocket | Pay as you go | both | Requests/min | 150 |

New WebSocket requests per minute for this API across all account keys. Open sockets do not count as new requests. Bursts can fail below the stated rate. Sarvam closes rejected sockets with code 1003. Check the reason. Check Dashboard > Rate Limits. Space out connection attempts or request a higher plan.

[Source 1](<https://docs.sarvam.ai/api/getting-started/rate-limits>)

## Telnyx

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Outbound voice | Trial | outbound | Simultaneous calls | 2 | 1, 2 | [Source 1](<https://support.telnyx.com/en/articles/1130717-limits-on-concurrent-outbound-calls>) · [Source 2](<https://support.telnyx.com/en/articles/4320411-more-about-outbound-voice-profiles>) |
| Outbound voice | Paid | outbound | Simultaneous calls | 5 | 1, 2 | [Source 1](<https://support.telnyx.com/en/articles/1130717-limits-on-concurrent-outbound-calls>) · [Source 2](<https://support.telnyx.com/en/articles/4320411-more-about-outbound-voice-profiles>) |
| Outbound voice | Verified | outbound | Simultaneous calls | 10 | 1, 3 | [Source 1](<https://support.telnyx.com/en/articles/1130717-limits-on-concurrent-outbound-calls>) · [Source 2](<https://support.telnyx.com/en/articles/4320411-more-about-outbound-voice-profiles>) |
| Outbound voice | Enterprise | outbound | Simultaneous calls | 10 | 1, 3 | [Source 1](<https://support.telnyx.com/en/articles/1130717-limits-on-concurrent-outbound-calls>) · [Source 2](<https://support.telnyx.com/en/articles/4320411-more-about-outbound-voice-profiles>) |
| SIP Trunking | Standard proxy | outbound | Starts/s (CPS) | 20 | 4 | [Source 1](<https://support.telnyx.com/en/articles/15668484-calls-per-second-cps-limits>) |
| Call Control and TeXML | Account-specific | outbound | Starts/s (CPS) | Custom | 5 | [Source 1](<https://developers.telnyx.com/api-reference/call-information/list-dial-metrics>) · [Source 2](<https://developers.telnyx.com/docs/development/api-fundamentals/api-errors/index>) |
| Inbound voice | Channel billing | inbound | Simultaneous calls | Custom | 6 | [Source 1](<https://support.telnyx.com/en/articles/1130678-channel-billing-and-how-to-use-it>) |

1. Account default under the TPVE system for ordinary calls. Profile and connection caps can be lower. The account cap can trigger SIP 403 D1. A custom increase can override the default. Check Account Levels and Outbound Voice Profiles.
2. Support accepts increase requests from Verified accounts.
3. Ask support to raise the account limit.
4. SIP INVITEs per source IP per second. Credentials add a username check. One dial can send several INVITEs. Telnyx can reject excess INVITEs with SIP 503 P05. Pace requests at your dialler. Check SIP traces and ask support about a higher rate. Voice API dials have a separate limit.
5. Dials per second for each region on the account. Count Call Control Dial and TeXML together. Call Control error 90103 signals excess dials. Review rejected dials for each region separately. Read dps_limit in List dial metrics for the active region. Recent windows can lag by about 20 seconds.
6. Each purchased channel supports one call across all eligible numbers on channel billing. Once all channels are busy, the pool cannot take another call. Per-minute numbers use a separate billing method. Check Numbers > Channels in Mission Control and confirm which numbers share the pool.

## Twilio

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Programmable Voice | Default | outbound | Starts/s (CPS) | 1 | 1 | [Source 1](<https://www.twilio.com/docs/voice/api/call-resource>) · [Source 2](<https://www.twilio.com/docs/glossary/cps>) |
| Elastic SIP Trunking | Default | outbound | Starts/s (CPS) | 1 | 2 | [Source 1](<https://www.twilio.com/docs/sip-trunking/cps-trunk-termination>) · [Source 2](<https://www.twilio.com/docs/sip-trunking/troubleshooting>) |
| Programmable Voice | Trial | both | Simultaneous calls | 5 | 3, 4 | [Source 1](<https://help.twilio.com/articles/223180028>) · [Source 2](<https://www.twilio.com/docs/api/errors/10004>) |
| Elastic SIP Trunking | Trial | both | Simultaneous calls | 4 | 3, 5 | [Source 1](<https://help.twilio.com/articles/223180028>) · [Source 2](<https://www.twilio.com/docs/api/errors/10004>) · [Source 3](<https://www.twilio.com/docs/sip-trunking/troubleshooting>) |
| Programmable Voice and Elastic SIP Trunking | No approved customer profile | both | Simultaneous calls | 2 | 6 | [Source 1](<https://help.twilio.com/articles/223180028>) · [Source 2](<https://www.twilio.com/docs/api/errors/10004>) · [Source 3](<https://www.twilio.com/docs/sip-trunking/troubleshooting>) |
| Programmable Voice and Elastic SIP Trunking | Approved individual profile | both | Simultaneous calls | 3 | 6 | [Source 1](<https://help.twilio.com/articles/223180028>) · [Source 2](<https://www.twilio.com/docs/api/errors/10004>) · [Source 3](<https://www.twilio.com/docs/sip-trunking/troubleshooting>) |

1. Per account for POST /Calls. Inbound calls and TwiML Dial fall outside this rate. Twilio queues excess calls. The queue_time field estimates the delay before dialling. Check Console > Voice > Settings > General. Self-service increases require an approved Business Profile.
2. Per trunk and region for calls to the public phone network. A regional parent pool can also limit starts. Twilio rejects excess starts. Check SIP 503 and alerts 32001 (trunk) or 32012 (parent pool). Open the trunk’s Termination settings in Console. Check the parent account’s regional pool with sales.
3. The account limit counts both inbound and outbound calls. To lift the trial cap, upgrade and submit a Business Primary Customer Profile in Trust Hub.
4. Twilio rejects the next call with error 10004.
5. Twilio can reject the next call with SIP 503 when the trunk reaches its concurrency limit.
6. Inbound and outbound calls on accounts upgraded from trial on or after 3 February 2026. New calls can fail with Voice error 10004 or a SIP 503 concurrency error. Check the Primary Customer Profile in Trust Hub. Confirm the upgrade date before applying this limit.

## Vapi

Concurrent call lines

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Usage only | both | Simultaneous calls | 4 | 1 |
| Core | both | Simultaneous calls | 10 | — |
| Pro | both | Simultaneous calls | 30 | — |
| Premier | both | Simultaneous calls | Custom | — |

All organisations on the subscription share these lines. When all lines are busy, Vapi blocks new calls in both directions until a line frees up. Check concurrencyLimit and remainingConcurrentCalls in call responses. Add lines in the dashboard.

1. Legacy accounts include 10 lines per organisation.

[Source 1](<https://docs.vapi.ai/billing/pricing-and-success-packages>) · [Source 2](<https://docs.vapi.ai/calls/call-concurrency>)

<!-- Generated from data/providers.json with npm run directory. -->
