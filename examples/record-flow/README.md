# Record the flow

Plays the whole Mobtale flow in a real Chromium and saves numbered
screenshots plus one video (`.webm`):

1. Super Admin: overview, brands, publishers, the publisher, its app
   (placements and keys), campaigns and the campaign.
2. The partner site (the web sample): Gig Zone, video playing, poll question,
   "You earned 5 Credits".
3. Afterwards: Super Admin reports and the campaign, then the publisher's
   earnings and reports.

It creates its own brand, publisher, app, sandbox key, funded campaign and
publisher dashboard user through the admin API, so run it against a local or
sandbox backend, never production.

## Before you run it

Start these on your machine (see each repo's README):

- **Backend** (`mobtale-backend`): `make run` and `make worker`, with
  `MOBTALE_ADMIN_TOKEN` and `MOBTALE_DELIVERY_SIGNING_KEY` set, and
  `MOBTALE_BROWSER_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5174`.
- **Dashboard** (`mobtale-dashboard`): `npm run dev` on port 3000.
- **Gig UI**: `VITE_MOBTALE_SANDBOX_API_URL=http://localhost:8080 npm run dev -w @mobtale/gig-ui` (port 5173).
- Build the web loader once: `npm run build -w @mobtale/microgig-sdk`.

Each screen stays on the video for `MOBTALE_RECORD_STEP_PAUSE_MS` (2500)
after its screenshot, and every click and keystroke is slowed by
`MOBTALE_RECORD_SLOW_MO_MS` (250). Set both to 0 for the fastest run.

After the gig the script waits, up to `MOBTALE_RECORD_REPORT_WAIT_SECONDS`
(420), until the reports count the impression: the worker rolls events up
every `MOBTALE_EVENT_ROLLUP_INTERVAL` (5m by default). Set that to `15s` in
the backend's `.env` for a quicker local run.

The video must be a real, short MP4 at an https address you may use, with a
thumbnail image; the backend only accepts https creatives.

## Run

```bash
cd examples/record-flow
npm install
npx playwright install chromium
MOBTALE_ADMIN_TOKEN=... \
MOBTALE_RECORD_VIDEO_URL=https://.../ad.mp4 \
MOBTALE_RECORD_THUMBNAIL_URL=https://.../ad.jpg \
MOBTALE_RECORD_VIDEO_SECONDS=15 \
npm run record
```

### Super Admin flow

`npm run record:admin` (same settings) does the Super Admin's whole job in
the dashboard UI, with no API seeding: adds two brands, a publisher, its web
app, a placement and a sandbox key, blocks the rival brand, creates a Video
Poll campaign from the form, funds and approves it, adds a publisher dashboard
user, plays a gig on the partner site with the key the UI issued, stops and
clears gig delivery, pauses and resumes the campaign, shows the reports, ends
the campaign (refunding the brand) and signs in as the new publisher user. It
saves to `out/super-admin/`. It types each field key by key
(`MOBTALE_RECORD_TYPE_DELAY_MS`, 60) and leaves each filled-in form on screen
for `MOBTALE_RECORD_FORM_PAUSE_MS` (1500) before sending it. Campaign times are entered in
`MOBTALE_RECORD_TIME_ZONE` (`Asia/Kolkata`, the backend's
`MOBTALE_CAMPAIGN_DAY_TIMEZONE`).

Everything lands in `examples/record-flow/out/` (ignored by git). Other
settings and their defaults are in `lib/read-record-config.mjs`.
