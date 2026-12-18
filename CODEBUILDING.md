# Code building standards (TypeScript)

Same principles as the backend's `CODEBUILDING.md`, adapted for TypeScript.

## 1. Files

- **One type per file**, named after it in kebab-case: `retry-policy.ts` holds `RetryPolicy`.
- **One function per file**, named after it: `parse-bridge-message.ts` holds
  `parseBridgeMessage`. Private helpers used only there may stay in the file.
- **One component per file**: `gig-card.tsx` holds `GigCard`.
- **Tests sit next to the file they test**: `parse-bridge-message.test.ts`.
  Shared test helpers live in `src/test/`.
- Each package has one `index.ts` that is its only public surface.

## 2. Packages

| Package                         | Holds                                               | May import             |
| ------------------------------- | --------------------------------------------------- | ---------------------- |
| `api-client`                    | Generated API types, typed HTTP client, retries     | nothing internal       |
| `bridge`                        | Shell ↔ UI message protocol                         | nothing internal       |
| `gig-ui`                        | Hosted UI: components, state machines, event queue  | `api-client`, `bridge` |
| `web` (`@mobtale/microgig-sdk`) | Web loader: iframe host, bridge host, caches, queue | `bridge`               |

Inside a package: `types/` for types, `components/` for UI, `state/` for state
machines, `rules/` for pure decisions (error to state, milestones), `settings/`
for defaults, `events/` for the event queue, `operations/` or `http/` for I/O,
`ids/` for id helpers. In `gig-ui` also: `copy/` for user-facing words,
`theme/` for partner theming, `video/` for media I/O, `styles/` for CSS,
`shell/` for the UI end of the bridge, `app/` for the controller and startup
that tie it all together, and `preview/` for the screens preview (never
exported). `app/main.tsx` and `preview/main.tsx` are the only files that touch
`window` or run on load; everything they call takes its browser APIs as options.
In `web`: `core/` for the `MicrogigSdk` class and its shared instance,
`host/` for the shell end of the bridge, `storage/` for `localStorage`-backed
state, `browser/` for the only code that touches `window` and the DOM, and
`http/` for requests. `MicrogigSdk` takes its browser APIs as options, so
tests run it against `fakeEnvironment` and `fakeDocument`.

## 3. Naming over comments

- Names say what and why: `sendWithRetry`, `parseBridgeMessage`, `isBridgeName`,
  `backoffDelayMs`.
- Comments only for the non-obvious "why" (jitter, security reasons for dropping
  a message). Never restate the code. No JSDoc essays.
- Units in names: `requestTimeoutMs`, `rewardCredits`, `valuePaise`, `cacheTtlSeconds`.
- Booleans read as questions: `isBridgeName`, `canRetry`, `timedOut`.

## 4. Configuration

- **Nothing hardcoded.** URLs, timeouts, cache lifetimes, batch sizes and caps
  come from options or partner config, each with one named default
  (`const defaultRequestTimeoutMs = 8000`).
- Theme, credit name, caps and blocked brands come from `GET /v1/partner/config`.
- Every config key has a default; undefined config must be impossible.

## 5. TypeScript practices

- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` stay on.
- No `any`. Use `unknown` at boundaries and narrow it (see `parseBridgeMessage`).
- Generated API types are the contract; alias them in `types/`, never retype them.
- Errors are values the caller can branch on (`ApiError.code`), not strings.
- Inject what touches the outside world (`fetch`, clock, `random`, `sleep`) so
  tests are deterministic.
- No top-level side effects; nothing runs on import.

## 6. SDK rules

- Never throw into the host app. Public functions resolve with a state; UI shows
  a fallback for every failure.
- Retry only when the server says `retryable` (429, 502, 503, 504, network).
  Honour `Retry-After`. One request id across attempts.
- Every completion carries an idempotency key generated once and reused on
  every retry.
- No dependency heavier than it is worth: no lodash, no moment, no UI kit.
  Check the bundle budget before adding anything.
- No personal data in logs, events or error messages.
- Animations use `transform` and `opacity` only and respect
  `prefers-reduced-motion`.

## 7. Tests

- Every new function gets a test file next to it.
- Use `it.each` tables for parsers and rules with several cases.
- Test failure paths as carefully as success: retries, timeouts, malformed
  responses, offline, duplicate completions.
- UI: every state of every component renders and has a test. Screens are
  hook-free and take everything as props, so tests expand them with
  `renderTree` and read them with `textOf`, `findAll` and `buttonsOf` (in
  `src/test/`) without a DOM. Stateful pieces are small class components whose
  lifecycle methods are called directly against fakes (`fakeVideo`, `fakeHls`).

## 8. Workflow

- Branch from `main`, one package or feature per pull request.
- `npm run format`, `npm run typecheck`, `npm test` before pushing; CI must pass.
- After a backend API change: `npm run sync:spec`, commit the spec and the
  regenerated types together.
- Ayush reviews and merges. Claude never merges to `main`.
