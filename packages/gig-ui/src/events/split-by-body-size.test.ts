import type { SdkEvent } from "@mobtale/api-client";
import { describe, expect, it } from "vitest";
import { splitByBodySize } from "./split-by-body-size.js";

function events(count: number, note = ""): SdkEvent[] {
  return Array.from({ length: count }, (_, i) => ({
    name: "gig_impression",
    eventId: `evt_${i}`,
    sequence: i,
    occurredAt: "2026-12-20T00:00:00.000Z",
    ...(note ? { properties: { note } } : {}),
  }));
}

function bodyBytes(batch: SdkEvent[]): number {
  return new TextEncoder().encode(JSON.stringify({ events: batch })).length;
}

describe("splitByBodySize", () => {
  it("keeps every batch's request body within the byte limit, in order", () => {
    const all = events(40, "x".repeat(200));
    const batches = splitByBodySize(all, 2_000, 100);
    expect(batches.length).toBeGreaterThan(1);
    expect(batches.every((batch) => bodyBytes(batch) <= 2_000)).toBe(true);
    expect(batches.flat()).toEqual(all);
  });

  it("keeps every batch within the event limit", () => {
    expect(splitByBodySize(events(7), 60_000, 3).map((batch) => batch.length)).toEqual([3, 3, 1]);
  });

  it("drops an event no request could carry", () => {
    const [small] = events(1);
    const huge = { ...events(1, "y".repeat(5_000))[0]!, eventId: "evt_huge" };
    expect(splitByBodySize([huge, small!], 1_000, 100)).toEqual([[small]]);
  });
});
