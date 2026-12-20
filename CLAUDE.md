# Mobtale SDK

The SDK partners embed so their users can complete sponsored Micro-Gigs (Video
Poll first) and earn credits spendable in that same app. Backend:
`Mobtale/mobtale-backend`. Owner: Ayush Shaw.

Read before working:

- `CODEBUILDING.md`: how code is written here (one type or function per file,
  names over comments, no hardcoded config). Follow it exactly.
- `ARCHITECTURE.md`: packages, bridge, flows, budgets.
- Design doc: https://claude.ai/artifact/V8mwXcdnhiKZwiTE4NS5xS

## Non-negotiables

1. The SDK never crashes, blocks or slows the host app. Every failure has a fallback state.
2. No business logic in the client. The backend decides gigs, credits and verification.
3. No secrets in the bundle. Only the session token, in memory.
4. No personal data in logs or events.
5. The API contract is `packages/api-client/openapi.yaml`, copied from the backend.
   Never hand-edit generated types; run `npm run sync:spec`.
6. Never commit to `main` or merge. Branch, test, open a pull request.

## Commands

```bash
npm install
npm run sync:spec   # copy ../mobtale-backend/api/openapi.yaml and regenerate types
npm run typecheck
npm test
npm run format
npm run build        # hosted Gig UI, screens preview and the web loader (ES module and IIFE)
npm run check:size   # Gig UI first load (150 KB) and web loader (100 KB), gzipped
npm run sample:web   # web sample on :5174 (see examples/web-sample/README.md)
```

## Targets

Phones on 4G/5G, low-end Android as the baseline. Native shell < 100 KB gzipped
per platform, Gig UI first load < 150 KB gzipped, `init()` < 300 ms at p75 with
a warm config cache, video first frame < 1 s at 480p.

## Next, in order

1. Done: `@mobtale/api-client` (generated types, retry policy, headers) and
   `@mobtale/bridge` (protocol v1, allowlist, parsing).
2. `@mobtale/gig-ui`: hosted UI (Preact + Vite). Done: GigZone and GigPlayer
   state machines with every state from ARCHITECTURE.md, error-to-state rules,
   event queue (flush every 10 s or 10 events, sequence numbers, retries).
   Done: components for every state, Video Poll player (480p first, hls.js
   light loaded only when the browser can't play HLS), completion screen,
   theming from partner config, a screens preview (`npm run preview -w
@mobtale/gig-ui`) and a first-load budget check in CI.
   Done: the hosted app (`index.html`): session from the shell, API host chosen
   from the session's environment, partner config for theme and credit name,
   impressions after 1 s at half visible, progress milestones, back lock,
   offline completion hand-off, events to the server and to the shell.
3. `@mobtale/microgig-sdk` (web). Done: `init()` never rejects and can be
   called again with a fresh token, `showGigZone(element)` in a sandboxed
   iframe, bridge host that checks the frame and the Gig UI's origin, offline
   completion queue (`localStorage`, 24 h, sent on reconnect and on init),
   sandbox watermark, `on()` events for the host, partner config cache (the
   server's `cacheTtlSeconds`, at most 1 h) and a frame that fits the Gig UI's
   height.
4. Done: `examples/web-sample` (`npm run sample:web`): three-step integration
   with a small server that plays the partner backend. Played end to end
   (zone, start, video, poll, credits, session renewal) against a local backend
   in a simulated DOM (happy-dom); not yet in a real browser. Local setup needs
   both origins allowed and SDK 0.1.0 accepted (see its README).
5. Native shell for the first publisher's platform (Android or iOS), then React Native.
6. Size and performance checks in CI (bundle budget).

## Open questions

- First publisher and its app platform (decides step 5)
- Gig UI hosting domain (assume `gigs.mobtale.com`, sandbox `gigs.dev.mobtale.com`)
