import { describe, expect, it, vi } from "vitest";
import { handleSampleRequest } from "./handle-sample-request.mjs";

const config = {
  apiSecret: "sk_test",
  placementId: "plc_1",
  environment: "sandbox",
  apiBaseUrl: "http://localhost:8080",
  gigUiUrl: undefined,
  partnerUserRef: "u_1",
  requestTimeoutMs: 1000,
};

const readFile = vi.fn(async (path) => `contents of ${path}`);

function fetchReturning(status, body) {
  return vi.fn(async () => ({ ok: status < 300, status, json: async () => body }));
}

describe("handleSampleRequest", () => {
  it("serves the page, the page script and the built loader", async () => {
    for (const [pathname, path] of [
      ["/", "public/index.html"],
      ["/app.js", "public/app.js"],
      ["/sdk/microgig-sdk.js", "../../packages/web/dist/microgig-sdk.js"],
    ]) {
      const answer = await handleSampleRequest("GET", pathname, config, { readFile, fetchFn: vi.fn() });
      expect(answer).toMatchObject({ status: 200, body: `contents of ${path}` });
    }
  });

  it("hands the page a session without the API secret", async () => {
    const answer = await handleSampleRequest("POST", "/session", config, {
      readFile,
      fetchFn: fetchReturning(201, { sessionToken: "st_1", environment: "sandbox" }),
    });
    expect(answer.status).toBe(200);
    expect(JSON.parse(answer.body)).toEqual({
      sessionToken: "st_1",
      environment: "sandbox",
      placementId: "plc_1",
      apiBaseUrl: "http://localhost:8080",
    });
    expect(answer.body).not.toContain("sk_test");
  });

  it("includes the Gig UI URL when one is set", async () => {
    const answer = await handleSampleRequest(
      "POST",
      "/session",
      { ...config, gigUiUrl: "http://localhost:5173/" },
      { readFile, fetchFn: fetchReturning(201, { sessionToken: "st_1" }) },
    );
    expect(JSON.parse(answer.body)).toMatchObject({ gigUiUrl: "http://localhost:5173/", environment: "sandbox" });
  });

  it("answers 502 when the API refuses the session", async () => {
    const answer = await handleSampleRequest("POST", "/session", config, {
      readFile,
      fetchFn: fetchReturning(401, {}),
    });
    expect(answer.status).toBe(502);
    expect(JSON.parse(answer.body)).toEqual({ error: "SESSION_FAILED", status: 401 });
  });

  it("says to build the loader when its file is missing", async () => {
    const missing = vi.fn(async () => {
      throw new Error("ENOENT");
    });
    const answer = await handleSampleRequest("GET", "/sdk/microgig-sdk.js", config, {
      readFile: missing,
      fetchFn: vi.fn(),
    });
    expect(answer).toMatchObject({
      status: 404,
      body: "Build the loader first: npm run build -w @mobtale/microgig-sdk",
    });
  });

  it.each([
    ["GET", "/session"],
    ["POST", "/"],
    ["GET", "/../server.mjs"],
    ["GET", "/public/index.html"],
  ])("answers 404 for %s %s", async (method, pathname) => {
    const answer = await handleSampleRequest(method, pathname, config, { readFile, fetchFn: vi.fn() });
    expect(answer.status).toBe(404);
  });
});
