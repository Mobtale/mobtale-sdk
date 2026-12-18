# Mobtale SDK

TypeScript monorepo for the Mobtale Micro-Gig SDK.

| Package               | What it is                                                                  |
| --------------------- | --------------------------------------------------------------------------- |
| `@mobtale/api-client` | Typed client for the Mobtale API, generated from the backend's OpenAPI spec |
| `@mobtale/bridge`     | Message protocol between the native/web shell and the hosted Gig UI         |

Coming next: `@mobtale/gig-ui` (hosted UI) and `@mobtale/microgig-sdk` (web loader).

```bash
npm install
npm run typecheck
npm test
```

See `CLAUDE.md`, `CODEBUILDING.md` and `ARCHITECTURE.md`.
