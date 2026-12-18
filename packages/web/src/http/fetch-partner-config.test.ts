import { expect, it } from "vitest";
import type { Session } from "../types/session.js";
import { fetchPartnerConfig } from "./fetch-partner-config.js";

const session: Session = {
  sessionToken: "sdk_1",
  deviceId: "dev_1",
  environment: "sandbox",
  placementId: "plc_1",
  apiBaseUrl: "https://api.example.com",
  gigUiUrl: "https://gigs.example.com/",
};

function read(respond: () => Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return respond();
  }) as unknown as typeof globalThis.fetch;
  const result = fetchPartnerConfig({ fetch, session, sdkVersion: "0.1.0", requestId: "req_1", timeoutMs: 1000 });
  return { result, calls };
}

it("reads the config with the session's headers", async () => {
  const { result, calls } = read(async () => new Response(JSON.stringify({ partnerId: "pub_1" }), { status: 200 }));
  expect(await result).toEqual({ partnerId: "pub_1" });
  expect(calls[0]?.url).toBe("https://api.example.com/v1/partner/config");
  expect(calls[0]?.init.method).toBe("GET");
  expect(calls[0]?.init.headers).toMatchObject({
    Authorization: "Bearer sdk_1",
    "X-SDK-Version": "0.1.0",
    "X-Platform": "web",
    "X-Device-Id": "dev_1",
    "X-Request-ID": "req_1",
  });
});

it.each([
  ["an error status", async () => new Response(JSON.stringify({ code: "SESSION_EXPIRED" }), { status: 401 })],
  ["a body that is not an object", async () => new Response("[1]", { status: 200 })],
  ["a body that is not JSON", async () => new Response("<html>", { status: 200 })],
  ["a network error", async () => Promise.reject(new TypeError("offline"))],
])("gives nothing for %s", async (_name, respond) => {
  expect(await read(respond).result).toBeUndefined();
});
