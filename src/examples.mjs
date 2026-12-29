import inbound from '../examples/inbound.json' with { type: 'json' };
import outbound from '../examples/outbound.json' with { type: 'json' };
import burst from '../examples/burst.json' with { type: 'json' };
import livekit from '../examples/livekit.json' with { type: 'json' };
import transfers from '../examples/transfers.json' with { type: 'json' };
import streams from '../examples/streams.json' with { type: 'json' };

export const examples = {
  'Inbound calls · Retell and Telnyx': inbound,
  'Paced dials · Vapi and Twilio': outbound,
  'Burst traffic · Vapi and Twilio': burst,
  'Shared speech model · LiveKit': livekit,
  'Warm transfers · Synthflow': transfers,
  'Two streams per call · Bandwidth and AWS': streams
};
