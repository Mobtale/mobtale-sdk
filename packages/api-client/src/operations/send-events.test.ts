import { describe, expect, it } from "vitest";
import { testClient } from "../test/test-client.js";

const ok = { status: 200, body: { accepted: 1, duplicates: 0 } };
const event = { name: "gig_completed" as const, eventId: "evt_1", sequence: 1, occurredAt: "2026-12-21T00:00:00Z" };

describe("sendEvents", () => {
  it("does not ask for keepalive by default", async () => {
    const { client, calls } = testClient([ok]);
    await client.sendEvents([event]);
    expect(calls[0]?.init.keepalive).toBe(false);
  });

  it("asks for keepalive so a batch sent while the page unloads still arrives", async () => {
    const { client, calls } = testClient([ok]);
    await client.sendEvents([event], { keepalive: true });
    expect(calls[0]?.url).toBe("https://api.dev.mobtale.com/v1/events:batch");
    expect(calls[0]?.init.keepalive).toBe(true);
  });
});
