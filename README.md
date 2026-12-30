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

## Container images

One `Dockerfile`, two targets:

```bash
# The hosted Gig UI as static files. The sandbox API host is baked in at build time.
docker build --target gig-ui --build-arg VITE_MOBTALE_SANDBOX_API_URL=https://api.dev.example.com -t mobtale-gig-ui .
# The web sample (partner page and its small backend), on port 5174.
docker build --target web-sample -t mobtale-web-sample .
```

The web sample takes the settings in `examples/web-sample/README.md` when it
starts. The backend's `deploy/sandbox` runs both behind Caddy for the hosted
sandbox.

See `CLAUDE.md`, `CODEBUILDING.md` and `ARCHITECTURE.md`.

## Licence

MIT. See [LICENSE](LICENSE).
