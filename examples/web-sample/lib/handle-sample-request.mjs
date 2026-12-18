import { createSdkSession } from "./create-sdk-session.mjs";

const staticFiles = {
  "/": { path: "public/index.html", type: "text/html; charset=utf-8" },
  "/app.js": { path: "public/app.js", type: "text/javascript; charset=utf-8" },
  "/sdk/microgig-sdk.js": { path: "../../packages/web/dist/microgig-sdk.js", type: "text/javascript; charset=utf-8" },
};

// Routes one request. `readFile` and `fetchFn` are passed in so tests need no
// disk or network. Returns { status, type, body }.
export async function handleSampleRequest(method, pathname, config, { readFile, fetchFn }) {
  if (method === "POST" && pathname === "/session") {
    const session = await createSdkSession(config, fetchFn);
    if (!session.ok) return json(502, { error: "SESSION_FAILED", status: session.status });
    return json(200, {
      sessionToken: session.sessionToken,
      environment: session.environment,
      placementId: config.placementId,
      apiBaseUrl: config.apiBaseUrl,
      ...(config.gigUiUrl ? { gigUiUrl: config.gigUiUrl } : {}),
    });
  }

  const file = method === "GET" ? staticFiles[pathname] : undefined;
  if (!file) return { status: 404, type: "text/plain; charset=utf-8", body: "Not found" };
  try {
    return { status: 200, type: file.type, body: await readFile(file.path) };
  } catch {
    const hint = pathname.startsWith("/sdk/")
      ? "Build the loader first: npm run build -w @mobtale/microgig-sdk"
      : "Not found";
    return { status: 404, type: "text/plain; charset=utf-8", body: hint };
  }
}

function json(status, value) {
  return { status, type: "application/json; charset=utf-8", body: JSON.stringify(value) };
}
