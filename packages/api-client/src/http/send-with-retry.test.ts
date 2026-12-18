import { describe, expect, it } from "vitest";
import { ApiError } from "../client/api-error.js";
import { testClient } from "../test/test-client.js";

const balance = {
  balanceCredits: 10,
  reservedCredits: 0,
  availableCredits: 10,
  credit: { name: "Coins", valuePaise: 100 },
  asOf: "2026-12-18T00:00:00Z",
};
const unavailable = { status: 503, body: { code: "INTERNAL", message: "down", retryable: true } };

describe("sendWithRetry", () => {
  it("retries retryable failures and then succeeds", async () => {
    const { client, calls, sleeps } = testClient([unavailable, "network-error", { status: 200, body: balance }]);
    await expect(client.getCreditBalance()).resolves.toEqual(balance);
    expect(calls).toHaveLength(3);
    expect(sleeps).toEqual([500, 1000]);
  });

  it("keeps one request id across attempts", async () => {
    const { client, calls } = testClient([unavailable, { status: 200, body: balance }]);
    await client.getCreditBalance();
    const ids = calls.map((c) => (c.init.headers as Record<string, string>)["X-Request-ID"]);
    expect(ids[0]).toMatch(/^req_/);
    expect(ids[1]).toBe(ids[0]);
  });

  it("never retries a definitive failure", async () => {
    const { client, calls } = testClient([
      { status: 422, body: { code: "FRAUD_DETECTED", message: "", retryable: false } },
    ]);
    await expect(client.getCreditBalance()).rejects.toMatchObject({ code: "FRAUD_DETECTED", status: 422 });
    expect(calls).toHaveLength(1);
  });

  it("stops after the policy's maximum attempts", async () => {
    const { client, calls } = testClient([unavailable, unavailable, unavailable]);
    await expect(client.getCreditBalance()).rejects.toBeInstanceOf(ApiError);
    expect(calls).toHaveLength(3);
  });

  it("waits for Retry-After when the server sends it", async () => {
    const rateLimited = {
      status: 429,
      body: { code: "RATE_LIMITED", message: "", retryable: true },
      headers: { "Retry-After": "2" },
    };
    const { client, sleeps } = testClient([rateLimited, { status: 200, body: balance }]);
    await client.getCreditBalance();
    expect(sleeps).toEqual([2000]);
  });

  it("reports an error without a body as malformed", async () => {
    const { client } = testClient([{ status: 404 }]);
    await expect(client.getCreditBalance()).rejects.toMatchObject({ code: "MALFORMED_RESPONSE", retryable: false });
  });
});
