import type { SdkEvent } from "@mobtale/api-client";
import { describe, expect, it } from "vitest";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import { apiError } from "../test/fixtures.js";
import { manualTimers } from "../test/manual-timers.js";
import { EventQueue } from "./event-queue.js";

function setup(exitOutcome: "ok" | "retryable" | "refused" = "ok") {
  const sent: SdkEvent[][] = [];
  const sentOnExit: SdkEvent[][] = [];
  const timers = manualTimers();
  let ids = 0;
  let releaseSend: () => void = () => {};
  const queue = new EventQueue({
    settings: resolveGigUiSettings({ flushIntervalMs: 10_000, flushAtEventCount: 50 }),
    nowMs: () => Date.UTC(2026, 11, 20, 9, 0, 0),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
    newEventId: () => `evt_${++ids}`,
    initialSequence: 100,
    send: (events) => {
      sent.push(events);
      return new Promise<void>((resolve) => {
        releaseSend = resolve;
      });
    },
    sendOnExit: async (events) => {
      sentOnExit.push(events);
      if (exitOutcome === "retryable") throw apiError("NETWORK_ERROR", true);
      if (exitOutcome === "refused") throw apiError("INVALID_REQUEST");
    },
  });
  return { queue, sent, sentOnExit, timers, release: () => releaseSend() };
}

const sequences = (batches: SdkEvent[][]) => batches.flat().map((event) => event.sequence);

describe("EventQueue.flushOnExit", () => {
  it("sends the last events with the page-closing sender instead of waiting for the timer", async () => {
    const { queue, sent, sentOnExit, timers } = setup();
    queue.enqueue({ name: "gig_opened" });
    queue.enqueue({ name: "gig_completed" });
    await queue.flushOnExit();
    expect(sent).toEqual([]);
    expect(sequences(sentOnExit)).toEqual([100, 101]);
    expect(queue.pendingCount).toBe(0);
    expect(timers.pendingDelaysMs()).toEqual([]);
  });

  it("resends a batch that was already on its way, since closing the page cancels it", async () => {
    const { queue, sent, sentOnExit, release } = setup();
    queue.enqueue({ name: "gig_opened" });
    const inFlight = queue.flush();
    queue.enqueue({ name: "gig_completed" });
    await queue.flushOnExit();
    expect(sequences(sent)).toEqual([100]);
    expect(sequences(sentOnExit)).toEqual([100, 101]);
    release();
    await inFlight;
    expect(queue.pendingCount).toBe(0);
  });

  it("keeps events whose send failed, in case the page lives on", async () => {
    const { queue, sentOnExit, timers } = setup("retryable");
    queue.enqueue({ name: "gig_opened" });
    await queue.flushOnExit();
    expect(sentOnExit).toHaveLength(1);
    expect(queue.pendingCount).toBe(1);
    expect(timers.pendingDelaysMs()).toEqual([10_000]);
  });

  it("drops events the server refused, as a normal flush does", async () => {
    const { queue } = setup("refused");
    queue.enqueue({ name: "gig_opened" });
    await queue.flushOnExit();
    expect(queue.pendingCount).toBe(0);
  });

  it("sends nothing when the queue is empty", async () => {
    const { queue, sentOnExit } = setup();
    await queue.flushOnExit();
    expect(sentOnExit).toEqual([]);
  });
});
