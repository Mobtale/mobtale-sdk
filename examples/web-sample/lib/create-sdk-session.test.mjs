import { describe, expect, it, vi } from "vitest";
import { createSdkSession } from "./create-sdk-session.mjs";

const config = {
  apiSecret: "sk_test",
  apiBaseUrl: "http://localhost:8080",
  partnerUserRef: "u_1",
  environment: "sandbox",
  requestTimeoutMs: 1000,
};

function respond(status, body) {
  return vi.fn(async () => ({ ok: status >= 200 && status < 300, status, json: async () => body }));
}

describe("createSdkSession", () => {
  it("posts the user ref with the secret and returns the token", async () => {
    const fetchFn = respond(201, { sessionToken: "st_1", environment: "sandbox" });
    await expect(createSdkSession(config, fetchFn)).resolves.toEqual({
      ok: true,
      sessionToken: "st_1",
      environment: "sandbox",
    });
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe("http://localhost:8080/v1/sdk/sessions");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer sk_test");
    expect(JSON.parse(init.body)).toEqual({ partnerUserRef: "u_1" });
  });

  it("passes on the API's status when it refuses", async () => {
    await expect(createSdkSession(config, respond(401, {}))).resolves.toEqual({ ok: false, status: 401 });
  });

  it("treats a body without a token as a bad gateway", async () => {
    await expect(createSdkSession(config, respond(201, {}))).resolves.toEqual({ ok: false, status: 502 });
  });

  it("treats a network failure as a bad gateway", async () => {
    const fetchFn = vi.fn(async () => {
      throw new TypeError("offline");
    });
    await expect(createSdkSession(config, fetchFn)).resolves.toEqual({ ok: false, status: 502 });
  });
});
