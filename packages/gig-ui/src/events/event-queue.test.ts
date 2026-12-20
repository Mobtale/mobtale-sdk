import type { SdkEvent } from "@mobtale/api-client";
import { describe, expect, it } from "vitest";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import { apiError } from "../test/fixtures.js";
import { manualTimers } from "../test/manual-timers.js";
import type { GigUiSettings } from "../types/gig-ui-settings.js";
import { EventQueue } from "./event-queue.js";

type Outcome = "ok" | "retryable" | "refused" | "crash";

function setup(outcomes: Outcome[] = [], settings: Partial<GigUiSettings> = {}) {
  const sent: SdkEvent[][] = [];
  const keepalives: (boolean | undefined)[] = [];
  const timers = manualTimers();
  let ids = 0;
  const queue = new EventQueue({
    settings: resolveGigUiSettings({ flushIntervalMs: 10_000, flushAtEventCount: 3, ...settings }),
    nowMs: () => Date.UTC(2026, 11, 18, 9, 0, 0),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
    newEventId: () => `evt_${++ids}`,
    initialSequence: 100,
    send: async (events, options) => {
      sent.push(events);
      keepalives.push(options.keepalive);
      const outcome = outcomes.shift() ?? "ok";
      if (outcome === "retryable") throw apiError("RATE_LIMITED", true);
      if (outcome === "refused") throw apiError("INVALID_REQUEST");
      if (outcome === "crash") throw new TypeError("boom");
    },
  });
  return { queue, sent, keepalives, timers, sequences: (batch: number) => sent[batch]?.map((event) => event.sequence) };
}

describe("EventQueue", () => {
  it("stamps each event with an id, a rising sequence and the time", () => {
    const { queue } = setup();
    expect(queue.enqueue({ name: "gig_zone_opened" })).toEqual({
      name: "gig_zone_opened",
      eventId: "evt_1",
      sequence: 100,
      occurredAt: "2026-12-18T09:00:00.000Z",
    });
    expect(queue.enqueue({ name: "gig_impression", deliveryId: "dlv_1" }).sequence).toBe(101);
  });

  it("starts sequences from the clock by default, so a reload never reuses one", () => {
    const queue = new EventQueue({
      settings: resolveGigUiSettings(),
      nowMs: () => 1_700_000_000_000,
      send: async () => {},
    });
    expect(queue.enqueue({ name: "gig_zone_opened" }).sequence).toBe(1_700_000_000_000_000);
    queue.stop();
  });

  it("waits for the interval before sending a small batch", async () => {
    const { queue, sent, timers } = setup();
    queue.enqueue({ name: "gig_zone_opened" });
    queue.enqueue({ name: "gig_impression" });
    expect(sent).toEqual([]);
    expect(timers.pendingDelaysMs()).toEqual([10_000]);
    timers.fireAll();
    await queue.flush();
    expect(sent).toHaveLength(1);
    expect(queue.pendingCount).toBe(0);
  });

  it("sends at once when enough events are waiting", async () => {
    const { queue, sent, sequences } = setup();
    queue.enqueue({ name: "gig_opened" });
    queue.enqueue({ name: "gig_started" });
    queue.enqueue({ name: "gig_progress", properties: { progressPct: 25 } });
    await queue.flush();
    expect(sent).toHaveLength(1);
    expect(sequences(0)).toEqual([100, 101, 102]);
  });

  it("splits a long queue into requests the server accepts", async () => {
    const { queue, sent } = setup([], { flushAtEventCount: 50, maxEventsPerRequest: 2 });
    for (let i = 0; i < 5; i++) queue.enqueue({ name: "gig_progress" });
    await queue.flush();
    expect(sent.map((batch) => batch.length)).toEqual([2, 2, 1]);
  });

  it.each<Outcome>(["retryable", "crash"])(
    "keeps a batch that failed with %s and resends the same sequences",
    async (outcome) => {
      const { queue, sent, timers, sequences } = setup([outcome]);
      queue.enqueue({ name: "gig_opened" });
      await queue.flush();
      expect(queue.pendingCount).toBe(1);
      expect(timers.pendingDelaysMs()).toEqual([10_000]);
      queue.enqueue({ name: "gig_started" });
      timers.fireAll();
      await queue.flush();
      expect(sent).toHaveLength(2);
      expect(sequences(1)).toEqual([100, 101]);
      expect(queue.pendingCount).toBe(0);
    },
  );

  it("drops a batch the server refused, so one bad event can't block the rest", async () => {
    const { queue, sent } = setup(["refused"]);
    queue.enqueue({ name: "gig_opened" });
    await queue.flush();
    expect(queue.pendingCount).toBe(0);
    queue.enqueue({ name: "gig_started" });
    await queue.flush();
    expect(sent.map((batch) => batch.map((event) => event.name))).toEqual([["gig_opened"], ["gig_started"]]);
  });

  it("drops the oldest events past the cap while offline", async () => {
    const { queue } = setup(["retryable"], { flushAtEventCount: 100, maxQueuedEvents: 3 });
    for (let i = 0; i < 5; i++) queue.enqueue({ name: "gig_progress" });
    expect(queue.pendingCount).toBe(3);
    await queue.flush();
    expect(queue.pendingCount).toBe(3);
  });

  it("sends one request at a time when flushed twice", async () => {
    const { queue, sent } = setup();
    queue.enqueue({ name: "gig_opened" });
    const first = queue.flush();
    const second = queue.flush();
    expect(second).toBe(first);
    await first;
    expect(sent).toHaveLength(1);
  });

  it("does nothing when flushed with no events", async () => {
    const { queue, sent, timers } = setup();
    await queue.flush();
    expect(sent).toEqual([]);
    expect(timers.pendingDelaysMs()).toEqual([]);
  });

  it("sends with keepalive only when asked, so a flush on pagehide survives the unload", async () => {
    const { queue, keepalives } = setup([], { flushAtEventCount: 50, maxEventsPerRequest: 1 });
    queue.enqueue({ name: "gig_opened" });
    await queue.flush();
    queue.enqueue({ name: "gig_completed" });
    queue.enqueue({ name: "gig_impression" });
    await queue.flush({ keepalive: true });
    queue.enqueue({ name: "gig_zone_opened" });
    await queue.flush();
    expect(keepalives).toEqual([false, true, true, false]);
  });

  it("cancels its timer when stopped", () => {
    const { queue, timers } = setup();
    queue.enqueue({ name: "gig_opened" });
    queue.stop();
    expect(timers.pendingDelaysMs()).toEqual([]);
  });
});
