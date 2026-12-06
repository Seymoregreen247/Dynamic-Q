# Dynamic Q Pro 2 — development only
Existing index.html, wallet, NFC, service worker and routes are unchanged.
New endpoint: /.netlify/functions/dq-v2-scan?id=NV-001
Configure server-side Netlify environment variables:
- DQ_ZAPIER_WEBHOOK_URL: private Catch Hook URL, never commit.
- DQ_CAMPAIGNS_JSON: example (not live):
  {"NV-001":{"destination":"https://tshirtsbysg.com/#originals","campaign_id":"night-vision","territory":"Roslindale","ambassador_id":"AMB-001"}}
Use unique IDs per sticker or placement. Assigned territory is not actual scanner location. No IP, precise location or personal identifiers are sent.
Webhook payload: event_id, event_type, timestamp, qr_id, campaign_id, territory, ambassador_id.
Map to QR Tracking in SG Business Command Center. Count redirects, not unique people. Link previews and repeat visits can inflate counts. UTM parameters are not proof of a purchase; reconcile Shopify discount codes and order attribution separately.
Prototype sends one webhook per redirect, with a 1.5s timeout; failed delivery does not block redirect, but events can be lost. Before production implement durable queue, retries, deduplication, abuse controls and batch reporting. Registry is operator-managed environment configuration; admin UI and persistent analytics are not implemented.
Release gates: separate preview deployment; verify valid/invalid ID, malformed registry, HTTPS-only destination, hook success/failure, UTM preservation, mobile QR scan, no secrets in browser, existing wallet/NFC regression, task budget. Do not merge or deploy production until approved.
Existing printed direct-link QR codes cannot be retroactively tracked individually unless their encoded URL already passes through a controllable redirect.
