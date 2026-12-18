# SDK architecture

Full design doc with diagrams: https://claude.ai/artifact/V8mwXcdnhiKZwiTE4NS5xS

## Shape

```
Host app
 └─ Shell (what partners install: web loader now, Android/iOS later)
     • init(), session token in memory, config cache, offline completion queue
     • hosts the Gig UI in an iframe (web) or WebView (mobile)
     • bridge host: allowlisted messages only, origin checked
       │ JSON bridge (@mobtale/bridge, protocol v1)
       └─ Hosted Gig UI (@mobtale/gig-ui, served from the Mobtale CDN)
           • GigZone, GigPlayer, Wallet; all state machines; theming
           • calls the Mobtale API through @mobtale/api-client
           • event queue → POST /v1/events:batch and → host via the bridge
```

One UI codebase for every platform; UI changes ship without an SDK release.

## Packages

| Package                                       | Status                                                           |
| --------------------------------------------- | ---------------------------------------------------------------- |
| `packages/api-client` (`@mobtale/api-client`) | Done                                                             |
| `packages/bridge` (`@mobtale/bridge`)         | Done                                                             |
| `packages/gig-ui` (`@mobtale/gig-ui`)         | Done: screens, player and the hosted app wired to API and bridge |
| `packages/web` (`@mobtale/microgig-sdk`)      | Done: init, Gig Zone frame, bridge host, offline queue           |
| `examples/web-sample`                         | Done: page and partner-backend stand-in (`npm run sample:web`)   |
| Android / iOS / React Native shells           | After the first publisher is chosen                              |

## API contract

- Source of truth: `mobtale-backend/api/openapi.yaml`.
- Copied to `packages/api-client/openapi.yaml`; types generated with
  `openapi-typescript` into `src/generated/schema.ts`.
- CI regenerates and fails if the committed types differ from the spec.

## Partner integration

```ts
// 1. The partner backend calls POST /v1/sdk/sessions with its API secret
//    and an opaque partnerUserRef, and hands the session token to the app.
// 2. Init
const result = await MobtaleSDK.init({
  placementId: "plc_123",
  environment: "sandbox", // or "live"
  sessionToken: await getTokenFromYourBackend(),
  refreshSessionToken: getTokenFromYourBackend, // optional
});
// 3. Render (shows nothing if init failed; never throws)
const zone = MobtaleSDK.showGigZone(document.getElementById("earn"));
MobtaleSDK.on("backLockChanged", ({ locked }) => setBackButtonEnabled(!locked));
```

## Gig flow (SDK side)

1. Partner config → theme, credit name, caps. The Gig UI asks the shell first
   (`getConfig`, which the web loader caches for `cacheTtlSeconds`, at most
   `configCacheMaxAgeMs`, 1 h) and reads `GET /v1/partner/config` itself when
   the shell has none.
2. `POST /v1/ad-requests` → gigs with signed `deliveryId`, or `emptyReason`
   (`NO_GIGS`, `DAILY_CAP_REACHED`, `PAUSED`) and `retryAt`.
3. Card visible ≥ 1 s → `gig_impression` event.
4. Play → `POST /v1/engagement-sessions` → `startToken` (server records start time).
5. Progress events at 25/50/75/100%; back navigation locked during video and question.
6. Answer → `POST /v1/engagements/{id}/complete` with a fresh idempotency key,
   reused on every retry. Offline → queued by the shell, sent on reconnect within 24 h.
7. `verified` → celebration screen with `creditsEarned` and `balanceCredits`.
   `FRAUD_DETECTED` → "Credits couldn't be applied", no retry, no reason shown.

## Component states

GigZone: loading (skeletons), populated, empty, error, offline, daily cap reached, paused.

GigPlayer: video loading, playing, question, processing, completed, queued,
rejected, video failed (poll still completable).

## Gig UI state and events

- `nextGigZoneState` and `nextGigPlayerState` are pure reducers over the states
  above. Events that do not fit the current state are ignored, so a late video
  or network callback never moves the player backwards.
- A completion that still fails with a retryable error after the client's own
  retries is handed to the shell's offline queue (`shouldQueueCompletion`);
  anything else ends in `rejected` with a reason the UI turns into plain words
  (`fraud`, `expired`, `dailyCap`, `unavailable`), never the server's reason.
- `EventQueue` sends events every `flushIntervalMs` or once `flushAtEventCount`
  are waiting, at most `maxEventsPerRequest` (100) per request. Sequences start
  from the clock (ms × 1000) so a reload in the same session never reuses one.
  A retryable failure keeps the batch and resends the same sequences, which the
  server deduplicates; a refused batch (400) is dropped; past `maxQueuedEvents`
  the oldest events go.
- Every setting has a default in `defaultGigUiSettings`; `resolveGigUiSettings`
  falls back to it for anything missing or invalid.

## Gig UI screens

- `GigZoneView` and `GigPlayerView` render every state above from props alone;
  they hold no state and call nothing. `GigUiController` keeps the state with
  the reducers and `GigUiApp` passes its methods down.
- Every word a user reads is in `GigUiCopy` (`defaultGigUiCopy`), so partners can
  override copy later without code changes. A fraud rejection has a title and no
  reason.
- `ThemeRoot` turns the partner theme into CSS variables (`themeVariables`).
  Colours must be `#RRGGBB` and the font a plain family list, or the default is
  used, so partner config can never inject CSS. `system` mode follows the
  device's dark setting.
- `VideoSurface` picks the rendition at or just below `preferredVideoHeightPx`
  (480 by default). MP4, or HLS where the browser plays it natively, goes straight
  on the `<video>`; otherwise the hls.js light build is imported on demand (about
  117 KB gzipped, never in the first load). If autoplay is refused the native
  controls appear; if the video cannot play, the poll is still answerable
  (`videoFailed`).
- Animations use `transform` and `opacity` only and stop under
  `prefers-reduced-motion`.
- `npm run build -w @mobtale/gig-ui` builds the hosted app (`index.html`) and a
  preview page with every screen in every state (`preview.html`); `check:size`
  measures the hosted app's first load and fails CI past the budget.

## Hosted Gig UI

- The loader opens `index.html?shellOrigin=<its origin>`. The UI only posts to
  and accepts messages from the parent window at that origin (`https`, or
  `http` on localhost); without one it renders nothing.
- `startGigUi` asks the shell for `getSession`
  (`{ sessionToken, deviceId, platform, environment, placementId }`). The API
  host comes from the session's `environment` and the build
  (`VITE_MOBTALE_SANDBOX_API_URL`, `VITE_MOBTALE_LIVE_API_URL`, defaulting to
  the spec's servers), never from the shell, so a shell cannot send the token
  elsewhere. If partner config fails the zone still runs with the default theme
  and words.
- `GigUiController` drives the flow above: `gig_zone_opened`, then
  `gig_impression` once per delivery after `impressionVisibleMs` with at least
  `impressionVisibleRatio` of the card on screen and the app in the foreground;
  `gig_opened`, `gig_started`, `gig_progress` at each milestone, `gig_completed`,
  `gig_abandoned` when closed before answering, and `error_occurred` with a
  stage and code. Each goes to the event queue and, as a hint, to the shell
  (`emitEvent`).
- One answer sends one completion, whatever the number of taps. A completion
  that is still retryable goes to the shell's `queueCompletion` with its
  idempotency key; if the shell cannot take it, the player shows `rejected`.
- `setBackLocked` is sent whenever the lock changes (video, question,
  processing). `haptic` follows a verified completion. Results that arrive after
  the player closed, or for an older zone load, are dropped.
- Shell events: `networkChanged { online }` reloads an offline zone;
  `lifecycle { state: "foreground" | "background" }` pauses impressions and
  flushes events, as does the page being hidden.

## Web loader

- `@mobtale/microgig-sdk` ships as an ES module and an IIFE (`MobtaleSDK`)
  that runs nothing on load. `init()` resolves with `{ ok }` or a code
  (`INVALID_OPTIONS`, `NOT_IN_BROWSER`) and never rejects; calling it again
  replaces the session, so a partner can pass a fresh token.
- `showGigZone(container)` adds an iframe with `sandbox="allow-scripts
allow-same-origin"`, `allow="autoplay; fullscreen"`, no referrer and a
  minimum height, pointing at the Gig UI (`gigs.mobtale.com`, sandbox
  `gigs.dev.mobtale.com`) with `?shellOrigin=`. Sandbox shows a "Sandbox"
  watermark. It returns `{ isShown, destroy }`; before a successful `init()` it
  shows nothing.
- The bridge host accepts a message only from that frame's window and the Gig
  UI's origin, and only the protocol v1 methods. Handler failures go back as a
  coded error, never as a throw into the page.
- `getSession` answers with the token, a device id kept in `localStorage`
  (`dev_` and 32 hex characters), `platform: "web"`, the environment and the
  placement. `refreshSession` calls the partner's `refreshSessionToken`.
- `getConfig` answers `{ config }` from `localStorage` while it is fresh, and
  otherwise reads `GET /v1/partner/config` once for all zones on the page. The
  cache is kept per environment and API host and never holds the token. Any
  failure answers `UNAVAILABLE`, and the Gig UI reads the config itself.
- `setFrameHeight` (`{ heightPx }`) sets the frame's height, kept between
  `frameMinHeightPx` (320) and `frameMaxHeightPx` (2000). The Gig UI sends it
  whenever its content's height changes.
- `queueCompletion` stores the request in `localStorage` (one entry per
  engagement, 24 h, at most 50). The loader sends queued completions with the
  stored idempotency key on `init()` and when the browser comes back online;
  401, 408, 429 and 5xx stay queued, anything else is dropped. The token is
  never stored.
- Host events through `on(type, listener)`: `sdkEvent` (the Gig UI's events,
  plus `queued_completion_sent`), `backLockChanged`, `redemptionRequested`,
  `closeRequested`. Listener errors are contained.
- The loader sends `networkChanged` on online/offline and `lifecycle` when the
  page is hidden or shown.

## Bridge protocol v1

`{ v: 1, id, type: "request" | "response" | "event", name, payload, error? }`

| Name                                                                                                                                                | Direction  |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `getSession`, `refreshSession`, `getConfig`, `emitEvent`, `queueCompletion`, `openRedemption`, `haptic`, `setBackLocked`, `close`, `setFrameHeight` | UI → shell |
| `networkChanged`, `lifecycle`                                                                                                                       | shell → UI |

Anything else, any other version, or a malformed message is dropped. Responses
reuse the request's `id`. The UI times out a request after `bridgeTimeoutMs`
(5 s), or `sessionRefreshTimeoutMs` (15 s) for `refreshSession`, and only acts
on responses to requests it sent.

## Error handling

- `api-client` retries only retryable errors (max 3, full-jitter backoff from
  1 s, cap 10 s, `Retry-After` honoured), with one request id across attempts.
- On `SESSION_EXPIRED` it calls `refreshSessionToken` once and sends the request
  again with the new token, outside the retry budget. Calls that expire together
  share one refresh. In the Gig UI that refresh is the shell's `refreshSession`,
  which gets `sessionRefreshTimeoutMs` (15 s), since it goes through the
  partner's backend. If renewal fails, a completion goes to the offline queue
  instead of ending the gig as expired.
- Request timeout 8 s on 4G. Errors are `ApiError` with a stable `code`.
- The UI maps every code to a user-facing state; developer messages never reach users.

## Budgets (4G/5G, low-end Android baseline)

| Metric                    | Budget           |
| ------------------------- | ---------------- |
| Host cold start impact    | 0 ms             |
| `init()` warm cache (p75) | < 300 ms         |
| Gig Zone first render     | < 600 ms         |
| Video first frame (480p)  | < 1 s            |
| Shell size per platform   | < 100 KB gzipped |
| Gig UI first load         | < 150 KB gzipped |
| Extra memory              | < 15 MB          |
