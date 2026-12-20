import type { SdkEvent, SendOptions } from "@mobtale/api-client";
import { describe, expect, it } from "vitest";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import type { GigUiSettings } from "../types/gig-ui-settings.js";
import { manualTimers } from "../test/manual-timers.js";
import { EventQueue } from "./event-queue.js";

// A send that never settles stands in for the page going away: once it unloads,
// nothing after an await runs, so only requests already started reach the server.
function setup(settings: Partial<GigUiSettings> = {}) {
  const started: { events: SdkEvent[]; keepalive: boolean }[] = [];
  const timers = manualTimers();
  let ids = 0;
  const queue = new EventQueue({
    settings: resolveGigUiSettings({ flushIntervalMs: 10_000, flushAtEventCount: 1_000, ...settings }),
    nowMs: () => Date.UTC(2026, 11, 20, 9, 0, 0),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
    newEventId: () => `evt_${++ids}`,
    initialSequence: 100,
    send: (events, options: SendOptions) => {
      started.push({ events, keepalive: options.keepalive ?? false });
      return new Promise<void>(() => {});
    },
  });
  const reachedServer = () =>
    started.filter((request) => request.keepalive).flatMap((request) => request.events.map((event) => event.sequence));
  return { queue, started, reachedServer };
}

describe("EventQueue when the page is going away", () => {
  it("starts every keepalive batch at once, since later ones never start after unload", () => {
    const { queue, reachedServer } = setup({ maxEventsPerRequest: 2 });
    for (let i = 0; i < 5; i++) queue.enqueue({ name: "gig_progress" });
    void queue.flush({ keepalive: true });
    expect(reachedServer()).toEqual([100, 101, 102, 103, 104]);
  });

  it("resends a batch already on its way without keepalive, which the unload cancels", () => {
    const { queue, reachedServer } = setup();
    queue.enqueue({ name: "gig_impression" });
    void queue.flush();
    queue.enqueue({ name: "gig_completed" });
    void queue.flush({ keepalive: true });
    expect(reachedServer()).toEqual([100, 101]);
  });

  it("keeps keepalive bodies within the browser's limit, oldest events first", () => {
    const { queue, started } = setup({ keepaliveMaxBytes: 2_000 });
    for (let i = 0; i < 40; i++) queue.enqueue({ name: "gig_progress", properties: { note: "x".repeat(100) } });
    void queue.flush({ keepalive: true });
    const bytes = started.reduce((sum, request) => sum + JSON.stringify({ events: request.events }).length, 0);
    expect(bytes).toBeLessThanOrEqual(2_000);
    expect(started.flatMap((request) => request.events.map((event) => event.sequence))[0]).toBe(100);
    expect(queue.pendingCount).toBe(40);
  });
});
