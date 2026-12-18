# Web sample

A partner page that shows the Gig Zone in three steps, and a small server that
plays the partner's backend. No dependencies beyond Node 22.

```bash
MOBTALE_API_SECRET=<sandbox partner secret> \
MOBTALE_PLACEMENT_ID=<placement id> \
npm run sample:web
# open http://127.0.0.1:5174
```

## The three steps (`public/app.js`)

1. **Session:** the page asks its own backend (`POST /session` here), which
   calls `POST /v1/sdk/sessions` with the partner API secret and an opaque
   `partnerUserRef`. The secret stays on the server; the page only gets the
   short-lived session token.
2. **Init:** `init({ placementId, environment, sessionToken, refreshSessionToken })`.
   It never rejects; check `result.ok`.
3. **Render:** `showGigZone(element)`. Listen with `on()` for `sdkEvent`,
   `backLockChanged`, `redemptionRequested` and `closeRequested`.

## Settings

| Variable                  | Default                                                  |
| ------------------------- | -------------------------------------------------------- |
| `MOBTALE_API_SECRET`      | required; sandbox secret, never commit it                |
| `MOBTALE_PLACEMENT_ID`    | required                                                 |
| `MOBTALE_ENVIRONMENT`     | `sandbox` (or `live`)                                    |
| `MOBTALE_API_URL`         | the spec's server for the environment                    |
| `MOBTALE_GIG_UI_URL`      | the loader's default (`gigs.dev.mobtale.com` in sandbox) |
| `SAMPLE_HOST`             | `127.0.0.1`                                              |
| `SAMPLE_PORT`             | `5174`                                                   |
| `SAMPLE_PARTNER_USER_REF` | `sample-user-1`                                          |

## Against a local backend

Run the backend (`make run` in `mobtale-backend`, port 8080) and the Gig UI dev
server pointed at it, then the sample pointed at both:

```bash
VITE_MOBTALE_SANDBOX_API_URL=http://localhost:8080 npm run dev -w @mobtale/gig-ui
MOBTALE_API_URL=http://localhost:8080 MOBTALE_GIG_UI_URL=http://localhost:5173/ \
MOBTALE_API_SECRET=... MOBTALE_PLACEMENT_ID=... npm run sample:web
```

The Gig UI calls the API from its own origin, so the backend has to allow that
origin for browser requests. The backend has no CORS handling yet, so this
last step fails in a real browser until it does.
