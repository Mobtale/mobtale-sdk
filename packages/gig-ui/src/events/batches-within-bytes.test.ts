import type { SdkEvent } from "@mobtale/api-client";
import { describe, expect, it } from "vitest";
import { batchesWithinBytes } from "./batches-within-bytes.js";

function events(count: number, note = ""): SdkEvent[] {
  return Array.from({ length: count }, (_, i) => ({
    name: "gig_progress",
    eventId: `evt_${i}`,
    sequence: i,
    occurredAt: "2026-12-20T00:00:00.000Z",
    ...(note ? { properties: { note } } : {}),
  }));
}

const bodyBytes = (batches: SdkEvent[][]) =>
  batches.reduce((sum, batch) => sum + new TextEncoder().encode(JSON.stringify({ events: batch })).length, 0);

describe("batchesWithinBytes", () => {
  it("keeps every event when they fit, split by the event limit", () => {
    const all = events(7);
    const batches = batchesWithinBytes(all, 60_000, 3);
    expect(batches.map((batch) => batch.length)).toEqual([3, 3, 1]);
    expect(batches.flat()).toEqual(all);
  });

  it("stops at the byte budget, counting every batch's whole body, oldest first", () => {
    const all = events(40, "x".repeat(100));
    const batches = batchesWithinBytes(all, 2_000, 5);
    expect(bodyBytes(batches)).toBeLessThanOrEqual(2_000);
    expect(batches.flat()).toEqual(all.slice(0, batches.flat().length));
    expect(batches.flat().length).toBeLessThan(40);
  });

  it("returns nothing when even the first event is over the budget", () => {
    expect(batchesWithinBytes(events(1, "y".repeat(500)), 100, 5)).toEqual([]);
  });
});
