<a href="https://cotriad.ai/"><img src="../assets/cotriad-logo.svg" width="146" alt="cotriad.ai"></a>

# Voice provider limits

27 providers · 124 limits · Sources checked on 2026-12-29.

Check how many calls can stay open and how quickly new ones can start. A carrier may count several SIP requests for one dial. Speech services can count streams or connection attempts separately.

Use your account settings for planning. **Custom** means the number depends on the account or agreement. **Up to** marks a published ceiling. A limit for both directions can apply to a shared pool. Check the notes before combining traffic.

[Open the calculator](https://cotriad.ai/tools/voice-limits) · [Source data](../data/providers.json) · [JSON Schema](../data/schema.json)

## AWS

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Amazon Transcribe streaming | Regional default | both | Open streams | 25 | 1, 2 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/transcribe.html>) · [Source 2](<https://docs.aws.amazon.com/transcribe/latest/APIReference/API_streaming_StartStreamTranscription.html>) |
| Amazon Transcribe HTTP/2 starts | Regional default | both | Starts/s (CPS) | 25 | 2, 3 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/transcribe.html>) · [Source 2](<https://docs.aws.amazon.com/transcribe/latest/APIReference/API_streaming_StartStreamTranscription.html>) |
| Amazon Transcribe WebSocket starts | Regional default | both | Starts/s (CPS) | 25 | 2, 4 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/transcribe.html>) · [Source 2](<https://docs.aws.amazon.com/transcribe/latest/APIReference/API_streaming_StartStreamTranscription.html>) |
| Amazon Connect | New account default | both | Simultaneous calls | 10 | 5 | [Source 1](<https://docs.aws.amazon.com/connect/latest/adminguide/amazon-connect-service-limits.html>) |
| Amazon Chime SDK Voice Connector | Default | outbound | Starts/s (CPS) | 1 | 6 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/chime-sdk.html>) · [Source 2](<https://docs.aws.amazon.com/chime-sdk/latest/ag/edit-voicecon.html>) · [Source 3](<https://docs.aws.amazon.com/chime-sdk/latest/APIReference/API_voice-chime_Termination.html>) |
| Amazon Chime SDK Voice Connector | Default | both | Simultaneous calls | 10 | 7, 8 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/chime-sdk.html>) · [Source 2](<https://docs.aws.amazon.com/chime-sdk/latest/ag/edit-voicecon.html>) |
| Amazon Chime SDK SIP media application | Default | both | Simultaneous calls | 10 | 8, 9 | [Source 1](<https://docs.aws.amazon.com/general/latest/gr/chime-sdk.html>) · [Source 2](<https://docs.aws.amazon.com/chime-sdk/latest/dg/call-and-bridge.html>) |

1. Standard live transcription sessions over HTTP/2 and WebSocket share this per-account regional pool. Count streams, not audio channels.
2. LimitExceededException (HTTP 429) can also indicate rapid scaling or session duration. Check the cause before retrying with backoff. Check Amazon Transcribe in AWS Service Quotas for the account and Region in use.
3. StartStreamTranscription operations per second in one account and Region. Include only if each attempt opens a transcription stream.
4. StartStreamTranscriptionWebSocket operations per second in one account and Region. Select the transport you use.
5. Per instance in one Region. Count PSTN and WebRTC calls in flows, in queues, with agents or dialling out. Exclude external transfers and callbacks still awaiting an offer. Callers hear a fast busy tone when the instance is full. Outbound campaigns also require a separate quota that starts at zero. Check the applied quota in AWS Service Quotas. Older accounts can have lower limits. Use CloudWatch to monitor concurrent calls.
6. Each Voice Connector has its own outbound termination rate in the selected Region. AWS lists the adjustable rate without specifying whether calls wait or fail at this threshold. Check Calls per second in the connector’s termination settings. Review the regional quota before raising it.
7. Active calls across Voice Connectors on one AWS account in one Region. The start rate applies separately to each connector. Confirm how the trunk handles extra calls. Check Voice Connector Active Call Count in AWS Service Quotas for the selected Region.
8. AWS does not specify the overflow response in the quota table.
9. PSTN audio calls across the account in one Region. A CallAndBridge action uses two active calls. Set units per call to 2 for bridged sessions. Each leg stays active until disconnected. Check SIP Media Application Active Call Count in AWS Service Quotas. This pool is separate from Voice Connector capacity.

## AssemblyAI

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Real-time STT starts | Free | both | Requests/min | 5 | 1, 2 | [Source 1](<https://www.assemblyai.com/docs/streaming/rate-limits>) |
| Streaming TTS starts | Free | both | Requests/min | 5 | 2, 3 | [Source 1](<https://www.assemblyai.com/docs/tts/limits>) · [Source 2](<https://www.assemblyai.com/docs/errors>) |
| Real-time STT starts | Paid | both | Requests/min | 200 | 1, 4 | [Source 1](<https://www.assemblyai.com/docs/streaming/rate-limits>) |
| Streaming TTS starts | Paid | both | Requests/min | 200 | 3, 5 | [Source 1](<https://www.assemblyai.com/docs/tts/limits>) · [Source 2](<https://www.assemblyai.com/docs/errors>) |

1. New transcription sessions per minute across all keys on one account. Open sessions do not consume further starts. A new socket can close with code 1008. For the session limit error, retry in the next minute. Check Rate Limits in the dashboard. Count reconnects and any separate streams for each call.
2. The free rate stays fixed.
3. New synthesis WebSocket sessions per minute per account and region. STT has a separate allowance. Over the limit, the socket closes with code 3009. Wait for retry_after_seconds before reconnecting. Check the dashboard. Count each reconnect, including after the one-hour session limit. Reusing a session for more speech costs no new start.
4. Starting rate. Using at least 80% raises the next minute’s allowance by 10%. After 15 minutes without starts it returns to baseline.
5. This starting rate can increase with usage.

## Bandwidth

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Build Voice API and SIP | Free trial | both | Simultaneous calls | 5 | 1 | [Source 1](<https://dev.bandwidth.com/docs/voice/programmable-voice/build-free-trial/>) |
| Programmable Voice | Default | both | Simultaneous calls | 100 | 2 | [Source 1](<https://dev.bandwidth.com/docs/voice/programmable-voice/rateLimits/>) |
| Programmable Voice | Default | both | Starts/s (CPS) | 5 | 3 | [Source 1](<https://dev.bandwidth.com/docs/voice/programmable-voice/rateLimits/>) · [Source 2](<https://dev.bandwidth.com/docs/voice/programmable-voice/guides/callQueueing/>) |

1. US and Canada trial calls are restricted to your verified mobile number. Confirm whether API and SIP calls share the same pool. Each call can last up to 30 minutes. Bandwidth does not specify what happens to a sixth call on the trial. Check trial status in Build and verify the new limits when you buy credits.
2. Active sessions on the account. Confirm how transfers and additional call legs count towards your allocation. Creating an outbound call over the concurrent limit can return HTTP 429. Forwarded calls can still go through and count towards the cap. Check your provisioned limits with Account Management. Ask about inbound overflow before launch.
3. Inbound and outbound starts share the account rate. The rate at which the outbound queue releases calls can differ. The outbound queue holds five minutes of starts at the provisioned rate. Rate-limited outbound requests can return HTTP 429. Check the outbound queue status and dequeue rate. Ask Account Management for more capacity.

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

## Cartesia

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Managed Agents | Free | both | Simultaneous calls | 8 | 1, 2 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/line/infrastructure/scaling>) · [Source 3](<https://docs.cartesia.ai/line/integrations/telephony/batch-calling>) |
| Ink streaming STT | Free | both | Open streams | 8 | 2, 3, 4 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS active streams | Free | both | Open streams | 2 | 2, 4, 5 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS WebSockets | Free | both | Open streams | Up to 20 | 6, 7 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Managed Agents | Pro | both | Simultaneous calls | 12 | 1, 2 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/line/infrastructure/scaling>) · [Source 3](<https://docs.cartesia.ai/line/integrations/telephony/batch-calling>) |
| Ink streaming STT | Pro | both | Open streams | 12 | 2, 3, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS active streams | Pro | both | Open streams | 3 | 2, 5, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS WebSockets | Pro | both | Open streams | Up to 30 | 7, 9 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Managed Agents | Startup | both | Simultaneous calls | 20 | 1, 2 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/line/infrastructure/scaling>) · [Source 3](<https://docs.cartesia.ai/line/integrations/telephony/batch-calling>) |
| Ink streaming STT | Startup | both | Open streams | 20 | 2, 3, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS active streams | Startup | both | Open streams | 5 | 2, 5, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS WebSockets | Startup | both | Open streams | Up to 50 | 7, 10 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Managed Agents | Scale | both | Simultaneous calls | 60 | 1, 2 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/line/infrastructure/scaling>) · [Source 3](<https://docs.cartesia.ai/line/integrations/telephony/batch-calling>) |
| Ink streaming STT | Scale | both | Open streams | 60 | 2, 3, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS active streams | Scale | both | Open streams | 15 | 2, 5, 8 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS WebSockets | Scale | both | Open streams | Up to 150 | 7, 11 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Managed Agents | Enterprise | both | Simultaneous calls | Custom | 1, 12 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/line/infrastructure/scaling>) · [Source 3](<https://docs.cartesia.ai/line/integrations/telephony/batch-calling>) |
| Ink streaming STT | Enterprise | both | Open streams | Custom | 3, 8, 12 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Sonic TTS active streams | Enterprise | both | Open streams | Custom | 5, 8, 12 | [Source 1](<https://www.cartesia.ai/pricing>) · [Source 2](<https://docs.cartesia.ai/use-the-api/concurrency-limits-and-timeouts>) |
| Managed Agents | Outbound dialing | outbound | Starts/s (CPS) | 1 | 13 | [Source 1](<https://docs.cartesia.ai/line/infrastructure/scaling>) |

1. Inbound, outbound and batch calls share one organization limit. Standalone speech APIs have independent limits. A batch waits if it cannot reserve its requested capacity. Confirm overflow handling for individual calls with Cartesia. Count batch reservations. A batch defaults to half the organization limit if no target is set.
2. Check your subscription tier and any account changes with Cartesia.
3. Each STT WebSocket uses one account slot, including idle sockets. Concurrent HTTP transcriptions draw from the same pool. Close unused sockets. Cartesia closes them after three idle minutes.
4. Cartesia rejects excess requests with HTTP 429.
5. Each active WebSocket context ID or HTTP synthesis request consumes a slot. One call can use several contexts. Model the time spent generating audio. Count simultaneous generations. Idle sockets have a separate connection limit.
6. Up to 20 simultaneous TTS sockets, including idle ones.
7. The connection ceiling is ten times the plan’s TTS generation limit. Opening another socket at capacity returns HTTP 429. Cartesia closes sockets after five idle minutes. Use this limit if each call holds a dedicated socket. Check active context capacity separately.
8. Cartesia queues up to ten times this limit. Further requests receive HTTP 429 when the queue fills.
9. Up to 30 simultaneous TTS sockets, including idle ones.
10. Up to 50 simultaneous TTS sockets, including idle ones.
11. Up to 150 simultaneous TTS sockets, including idle ones.
12. Ask Cartesia for the limits in your agreement.
13. One outbound agent call trigger per second. The simultaneous call limit applies independently. Cartesia specifies the trigger rate without promising a queue for individual calls. Pace outbound triggers and confirm any carrier or contract-specific restrictions with Cartesia.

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

## Gladia

Live STT

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Free | both | Open streams | 5 | 1 |
| Self-serve | both | Open streams | 50 | 2 |
| Pro | both | Open streams | 200 | 3 |

Base live sessions per workspace. A session occupies a slot from creation until it ends or its unused URL expires. HTTP 429 can mean the pool is full or traffic is growing too fast. Respect Retry-After when supplied. Pricing and the live guide agree. Another Gladia guide lists 1 free and 30 paid. Confirm your workspace allocation before planning.

1. Before the first payment.
2. After the first payment.
3. Check the base and any higher ceiling in your contract.

[Source 1](<https://www.gladia.io/pricing>) · [Source 2](<https://eu.docs.gladia.io/limits/concurrency/>) · [Source 3](<https://docs.gladia.io/chapters/limits-and-specifications/concurrency>)

## Google Cloud

Text-to-Speech streaming

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Project default | both | Open streams | 100 |

Count simultaneous synthesis sessions across the project. A stream accepts input for at most 60 seconds. For turn-based speech, measure overlapping streams separately from call duration. A stream can also hit input size or idle time limits. Check the actual quota error before raising concurrency. Check ConcurrentStreamingSessionsPerProject in the Cloud TTS quotas for this project.

[Source 1](<https://docs.cloud.google.com/text-to-speech/quotas>)

## LiveKit

| Product | Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- | --- |
| Cloud agent sessions | Build | both | Simultaneous calls | 5 | 1 |
| Inference speech recognition (STT) | Build | both | Open streams | 5 | 2, 3, 4 |
| Inference speech synthesis (TTS) | Build | both | Open streams | 5 | 2, 4 |
| Inference realtime | Build | both | Open streams | 5 | 2, 4 |
| Inference speech recognition (STT) | Ship | both | Open streams | 20 | 2, 3 |
| Inference speech synthesis (TTS) | Ship | both | Open streams | 20 | 2 |
| Inference realtime | Ship | both | Open streams | 20 | 2 |
| Inference speech recognition (STT) | Scale | both | Open streams | 50 | 2, 3 |
| Inference speech synthesis (TTS) | Scale | both | Open streams | 50 | 2 |
| Inference realtime | Scale | both | Open streams | 50 | 2 |

1. Count one active hosted agent per slot. Free projects under the same user share limits. Self-hosted agents run separately. Do not assume a waiting caller will connect. A cold start can also delay the first call. Check the project’s Usage and limits page. Higher capacity requires a paid plan.
2. Default for each model. Count active connections to this model through LiveKit Inference. Check how your agent handles unavailable connections. A fallback model may have a separate quota. Review each model in Usage and limits. Check the applied quota before requesting an increase.
3. Multilingual Deepgram Nova-3 shares its model’s pool.
4. Free projects under one user share the limit.

[Source 1](<https://docs.livekit.io/deploy/admin/quotas-and-limits/>)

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

## Rev AI

Streaming STT

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Default | both | Open streams | 10 |

Simultaneous transcription streams per user. Each stream can run for three hours. Rev AI rejects an extra stream with error 4029. Streaming jobs cannot wait in a queue. Ask Rev AI support to check or raise your limit. Leave a spare slot when handing a long session to a new socket.

[Source 1](<https://docs.rev.ai/faq>) · [Source 2](<https://docs.rev.ai/resources/tutorials/recover-connection-streaming-api>)

## Sarvam AI

| Product | Plan | Direction | Metric | Limit |
| --- | --- | --- | --- | --- |
| Realtime STT WebSocket | Pay as you go | both | Requests/min | 150 |
| Bulbul v3 and v4 Flash TTS WebSocket | Pay as you go | both | Requests/min | 150 |

New WebSocket requests per minute for this API across all account keys. Open sockets do not count as new requests. Bursts can fail below the stated rate. Sarvam closes rejected sockets with code 1003. Check the reason. Check Dashboard > Rate Limits. Space out connection attempts or request a higher plan.

[Source 1](<https://docs.sarvam.ai/api/getting-started/rate-limits>)

## SignalWire

Voice

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Default Space | outbound | Starts/s (CPS) | 1 |

All projects in the Space share the outbound rate. Faxes count too. The Voice FAQ also lists a per-number limit for outbound SIP. SignalWire queues calls in order. A full backlog stops accepting new calls until space opens. The default backlog holds 10,000 calls. Ask Support about throughput and confirm any per-number restrictions. Use the Space Increase Request Form for a larger backlog.

[Source 1](<https://signalwire.com/docs/platform/rate-limits>) · [Source 2](<https://signalwire.com/docs/platform/voice>)

## Sinch

Voice API v2

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Batch pacing ceiling | outbound | Starts/s (CPS) | Up to 1,000 |

Up to 1000 requested starts per second per batch. The default maxCps is 1000. Account, route and carrier limits can reduce actual throughput. Calls wait for a start until the batch expires. The default timeout is three hours. Calls already in progress continue. Set batchOptions.maxCps and ttlSeconds. Check requestedCps in the batch summary and enter any lower account limit.

[Source 1](<https://developers.sinch.com/docs/voice-2.0/tutorials/call-pacing>)

## Smallest AI

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Atoms concurrency | Organisation | both | Simultaneous calls | Custom | 1 | [Source 1](<https://docs.smallest.ai/voice-agents/build/concurrency>) |
| Atoms imported SIP trunk | New trunk default | outbound | Starts/s (CPS) | 1 | 2, 3 | [Source 1](<https://docs.smallest.ai/voice-agents/build/calls-per-second>) |
| Atoms rented numbers | Per provider | outbound | Starts/s (CPS) | Custom | 3, 4 | [Source 1](<https://docs.smallest.ai/voice-agents/build/calls-per-second>) |

1. Telephony, web calls and chats share slots. A reservation guarantees minimum access to slots and does not cap that agent. Outbound calls queue. Incoming phone calls can ring for about 30 seconds and then disconnect if no slot opens. Check Concurrency and account for other agents’ reservations and usage.
2. The initial pacing rate applies to all numbers on one imported trunk. The carrier contract may differ. Check Calls per second on the Concurrency page and match the trunk setting to the carrier.
3. Excess dials wait for pacing. The carrier can still reject traffic above its own limit.
4. Numbers rented from the same provider share a rate. Use the standard or reserved setting for that provider. Check Concurrency under rented numbers. Contact support to change the rate.

## Soniox

| Product | Plan | Direction | Metric | Limit | Notes | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Real-time STT | Default | both | Open streams | 10 | 1, 2 | [Source 1](<https://docs.soniox.com/stt/rt/limits-and-quotas>) · [Source 2](<https://docs.soniox.com/console/concurrency-limits>) |
| Real-time STT | Default | both | Requests/min | 100 | 3, 4 | [Source 1](<https://docs.soniox.com/stt/rt/limits-and-quotas>) · [Source 2](<https://docs.soniox.com/api-reference/errors>) |
| Real-time TTS | Default | both | Open streams | 3 | 2, 5 | [Source 1](<https://docs.soniox.com/tts/rt/limits-and-quotas>) · [Source 2](<https://docs.soniox.com/console/concurrency-limits>) |
| Real-time TTS | Default | both | Requests/min | 100 | 4, 6 | [Source 1](<https://docs.soniox.com/tts/rt/limits-and-quotas>) · [Source 2](<https://docs.soniox.com/api-reference/errors>) |
| Omnio voice interactions | Account specific | both | Open streams | Custom | 7 | [Source 1](<https://docs.soniox.com/omnio/limits-and-quotas>) · [Source 2](<https://docs.soniox.com/console/concurrency-limits>) |

1. Active transcription streams. Idle WebSockets have a separate limit. Reconnecting to the same running stream uses no extra stream slot.
2. Soniox rejects the request with code 429 if either the organization or project runs out of slots. Check Usage > Activity in the Soniox Console for both organization and project limits. Use the tighter remaining allowance.
3. WebSocket transcription requests in 60 seconds, subject to organization and project quotas.
4. Count all requests each call makes. Code 429 with limit_exceeded can indicate too many requests. Check the error message and slow down if rate limited. Check the relevant product rate in the Soniox Console and request increases there.
5. Simultaneous synthesis streams across all sockets. Active REST synthesis requests draw from this pool too. Each stream can generate two minutes of audio.
6. Speech synthesis requests in 60 seconds, subject to organization and project quotas.
7. Connected interactions share an organization cap, with a possible additional project cap. Stored interactions have a separate limit. Soniox returns limit_exceeded and closes the connection before starting an excess interaction. Check interaction_concurrent for both scopes in the Soniox Console or GET /v1/concurrency-limits.

## Speechmatics

Real-time STT

| Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- |
| Free | both | Open streams | 2 | 1 |
| Pro | both | Open streams | 50 | 1 |
| Enterprise | both | Open streams | Custom | 2 |

At the limit, Speechmatics returns quota_exceeded and can close the socket with code 4005. Wait at least 5 to 10 seconds before retrying. Inspect the concurrent_session_usage message after the handshake for quota, usage, reporting region and update time.

1. Simultaneous real-time WebSocket transcription sessions under one contract. File processing has a separate allowance.
2. Real-time WebSocket capacity scales with demand under the enterprise agreement. Enter your confirmed allocation.

[Source 1](<https://www.speechmatics.com/pricing>) · [Source 2](<https://www.speechmatics.com/product/real-time>) · [Source 3](<https://docs.speechmatics.com/api-ref/realtime-transcription-websocket>)

## Synthflow

| Product | Plan | Direction | Metric | Limit | Notes |
| --- | --- | --- | --- | --- | --- |
| Workspace calls | Account terms | both | Simultaneous calls | Custom | 1 |
| Outbound attempts (CAPS) | Account terms | outbound | Starts/s (CPS) | Custom | 2 |

Extra calls may wait briefly or receive HTTP 429. Confirm the behaviour for your account.

1. The primary workspace and its subaccounts share active calls. Legacy plans retain their allocations. Check Add-Ons under Billing &amp; usage in the main workspace.
2. Count campaign dials, API calls and warm transfer attempts together across subaccounts. Cold SIP REFER transfers do not consume a start. Confirm CAPS in the account terms. Reserve capacity for warm transfers.

[Source 1](<https://docs.synthflow.ai/concurrency>)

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

## Vonage

Voice API and SIP trunking

| Plan | Direction | Metric | Limit |
| --- | --- | --- | --- |
| Default | outbound | Starts/s (CPS) | 3 |

Per rolling second across the account. Count each outbound phone, SIP, WebSocket or app leg. Subaccounts share the primary key’s cap. Vonage rejects excess starts, usually with HTTP 429 or SIP 503. A connect action can report throttling through a webhook. Check the account and subaccount allocations. Pace all workers together and contact Vonage for an increase.

[Source 1](<https://developer.vonage.com/en/voice/voice-api/concepts/cps-limit>) · [Source 2](<https://developer.vonage.com/en/voice/voice-api/guides/throttling-outbound-calls>)

<!-- Generated from data/providers.json with npm run directory. -->
