import { expect, it } from "vitest";
import { ApiError } from "../client/api-error.js";
import { testClient } from "../test/test-client.js";

const event = { name: "gig_impression" as const, eventId: "evt_1", sequence: 1, occurredAt: "2026-12-20T00:00:00Z" };

it("posts the batch as a keepalive request, so it outlives the page", async () => {
  const { client, calls } = testClient([{ status: 200, body: { accepted: 1, duplicates: 0 } }]);
  await client.sendEventsOnExit([event]);
  expect(calls[0]?.url).toBe("https://api.dev.mobtale.com/v1/events:batch");
  expect(calls[0]?.init.keepalive).toBe(true);
  expect(JSON.parse(String(calls[0]?.init.body))).toEqual({ events: [event] });
});

it("tries once, since nothing can wait for a retry while the page closes", async () => {
  const { client, calls, sleeps } = testClient([
    { status: 503, body: { code: "INTERNAL", message: "down", retryable: true } },
  ]);
  await expect(client.sendEventsOnExit([event])).rejects.toBeInstanceOf(ApiError);
  expect(calls).toHaveLength(1);
  expect(sleeps).toEqual([]);
});
