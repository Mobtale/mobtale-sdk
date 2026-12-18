import type { AdResponse, EngagementCompletion, EngagementSession } from "@mobtale/api-client";
import { describe, expect, it, vi } from "vitest";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import { deferred, type Deferred } from "../test/deferred.js";
import { fakeShell } from "../test/fake-shell.js";
import { apiError, otherGig, testEngagement, testGig } from "../test/fixtures.js";
import { manualTimers } from "../test/manual-timers.js";
import type { EventInput } from "../types/event-input.js";
import { lastOf } from "../test/last-of.js";
import { GigUiController } from "./gig-ui-controller.js";

const completion: EngagementCompletion = {
  engagementId: "eng_1",
  status: "verified",
  creditsEarned: 5,
  balanceCredits: 25,
};

function setup() {
  const adResponses: Deferred<AdResponse>[] = [];
  const engagements: Deferred<EngagementSession>[] = [];
  const completions: Deferred<EngagementCompletion>[] = [];
  const api = {
    requestGigs: vi.fn(() => push(adResponses)),
    startEngagement: vi.fn(() => push(engagements)),
    completeEngagement: vi.fn(() => push(completions)),
  };
  const shell = fakeShell();
  const tracked: EventInput[] = [];
  const timers = manualTimers();
  let now = 1_000_000;
  let keys = 0;
  const controller = new GigUiController({
    api,
    shell,
    events: { enqueue: (input) => tracked.push(input) },
    settings: resolveGigUiSettings(),
    placementId: "plc_1",
    nowMs: () => now,
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
    newIdempotencyKey: () => `key_${++keys}`,
  });
  return {
    controller,
    api,
    shell,
    timers,
    adResponses,
    engagements,
    completions,
    names: () => tracked.map((event) => event.name),
    tracked,
    advance: (ms: number) => (now += ms),
  };
}

function push<T>(list: Deferred<T>[]): Promise<T> {
  const next = deferred<T>();
  list.push(next);
  return next.promise;
}

async function populated(gigs = [testGig, otherGig]) {
  const t = setup();
  const opened = t.controller.open();
  t.adResponses[0]?.resolve({ gigs });
  await opened;
  return t;
}

async function atQuestion() {
  const t = await populated();
  const playing = t.controller.play(testGig);
  t.engagements[0]?.resolve(testEngagement);
  await playing;
  t.controller.videoReady();
  t.controller.videoEnded();
  return t;
}

describe("the zone", () => {
  it("opens, asks for the configured number of gigs and shows them", async () => {
    const t = await populated();
    expect(t.api.requestGigs).toHaveBeenCalledWith({ placementId: "plc_1", maxGigs: 3 });
    expect(t.controller.getState().zone).toEqual({ kind: "populated", gigs: [testGig, otherGig] });
    expect(t.names()).toEqual(["gig_zone_opened"]);
    expect(t.shell.callsNamed("emitEvent")[0]).toEqual({
      name: "gig_zone_opened",
      properties: { placementId: "plc_1" },
    });
  });

  it("shows an error and tracks it when the ad request fails", async () => {
    const t = setup();
    const opened = t.controller.open();
    t.adResponses[0]?.reject(apiError("INTERNAL"));
    await opened;
    expect(t.controller.getState().zone).toEqual({ kind: "error", code: "INTERNAL" });
    expect(lastOf(t.tracked)).toEqual({
      name: "error_occurred",
      properties: { stage: "ad_request", errorCode: "INTERNAL" },
    });
  });

  it("keeps only the answer to the newest load", async () => {
    const t = setup();
    const first = t.controller.loadZone();
    const second = t.controller.loadZone();
    t.adResponses[1]?.resolve({ gigs: [otherGig] });
    t.adResponses[0]?.resolve({ gigs: [testGig] });
    await Promise.all([first, second]);
    expect(t.controller.getState().zone).toEqual({ kind: "populated", gigs: [otherGig] });
  });

  it("goes offline and reloads once the network is back", async () => {
    const t = setup();
    const opened = t.controller.open();
    t.adResponses[0]?.reject(apiError("NETWORK_ERROR", true));
    await opened;
    t.controller.setOnline(false);
    expect(t.controller.getState().zone.kind).toBe("offline");
    t.controller.setOnline(true);
    expect(t.api.requestGigs).toHaveBeenCalledTimes(2);
  });

  it("keeps gigs on screen when the network drops", async () => {
    const t = await populated();
    t.controller.setOnline(false);
    t.controller.setOnline(true);
    expect(t.controller.getState().zone.kind).toBe("populated");
    expect(t.api.requestGigs).toHaveBeenCalledOnce();
  });

  it("tells subscribers about every change until they leave", async () => {
    const t = setup();
    const listener = vi.fn();
    const leave = t.controller.subscribe(listener);
    const opened = t.controller.open();
    leave();
    t.adResponses[0]?.resolve({ gigs: [testGig] });
    await opened;
    expect(listener).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledWith({ zone: { kind: "loading" } });
  });
});

describe("impressions", () => {
  it("counts a gig seen once it stays visible long enough, and only once", async () => {
    const t = await populated();
    t.controller.setGigVisible("dlv_1", true);
    expect(t.timers.pendingDelaysMs()).toEqual([1000]);
    t.advance(1000);
    t.timers.fireAll();
    t.controller.setGigVisible("dlv_1", false);
    t.controller.setGigVisible("dlv_1", true);
    expect(t.timers.pendingDelaysMs()).toEqual([]);
    expect(t.tracked.filter((event) => event.name === "gig_impression")).toEqual([
      { name: "gig_impression", deliveryId: "dlv_1" },
    ]);
  });

  it("does not count a gig that scrolled away too soon", async () => {
    const t = await populated();
    t.controller.setGigVisible("dlv_1", true);
    t.controller.setGigVisible("dlv_1", false);
    t.timers.fireAll();
    expect(t.names()).not.toContain("gig_impression");
  });

  it("waits out the rest when the timer fires early", async () => {
    const t = await populated();
    t.controller.setGigVisible("dlv_1", true);
    t.advance(400);
    t.timers.fireAll();
    expect(t.timers.pendingDelaysMs()).toEqual([600]);
    expect(t.names()).not.toContain("gig_impression");
  });

  it("does not count time with the app in the background", async () => {
    const t = await populated();
    t.controller.setGigVisible("dlv_1", true);
    t.controller.setForeground(false);
    expect(t.timers.pendingDelaysMs()).toEqual([]);
    t.controller.setGigVisible("dlv_2", true);
    expect(t.timers.pendingDelaysMs()).toEqual([]);
    t.controller.setForeground(true);
    t.controller.setGigVisible("dlv_2", true);
    expect(t.timers.pendingDelaysMs()).toEqual([1000]);
  });

  it("ignores gigs that are not on screen", async () => {
    const t = await populated([testGig]);
    t.controller.setGigVisible("dlv_9", true);
    expect(t.timers.pendingDelaysMs()).toEqual([]);
  });
});

describe("playing a gig", () => {
  it("opens the player, starts the engagement and locks back", async () => {
    const t = await populated();
    const playing = t.controller.play(testGig);
    expect(t.controller.getState()).toEqual({
      zone: { kind: "populated", gigs: [otherGig] },
      player: { kind: "videoLoading", gig: testGig },
    });
    t.engagements[0]?.resolve(testEngagement);
    await playing;
    t.controller.videoReady();
    expect(t.api.startEngagement).toHaveBeenCalledWith("dlv_1");
    expect(t.names()).toEqual(["gig_zone_opened", "gig_opened", "gig_started"]);
    expect(t.shell.callsNamed("setBackLocked")).toEqual([{ locked: true }]);
  });

  it("opens one player at a time", async () => {
    const t = await populated();
    void t.controller.play(testGig);
    void t.controller.play(otherGig);
    expect(t.api.startEngagement).toHaveBeenCalledOnce();
  });

  it("shows a refused start in plain words", async () => {
    const t = await populated();
    const playing = t.controller.play(testGig);
    t.engagements[0]?.reject(apiError("DAILY_CAP_REACHED"));
    await playing;
    expect(t.controller.getState().player).toEqual({ kind: "rejected", gig: testGig, reason: "dailyCap" });
    expect(lastOf(t.tracked)).toMatchObject({ name: "error_occurred", properties: { stage: "start_engagement" } });
  });

  it("tracks each progress milestone once", async () => {
    const t = await populated();
    const playing = t.controller.play(testGig);
    t.engagements[0]?.resolve(testEngagement);
    await playing;
    t.controller.videoReady();
    t.controller.videoProgress(30);
    t.controller.videoProgress(60);
    t.controller.videoProgress(55);
    t.controller.videoProgress(100);
    const progress = t.tracked.filter((event) => event.name === "gig_progress");
    expect(progress.map((event) => event.properties)).toEqual([
      { progressPct: 25 },
      { progressPct: 50 },
      { progressPct: 75 },
      { progressPct: 100 },
    ]);
    expect(progress[0]).toMatchObject({ deliveryId: "dlv_1", engagementId: "eng_1" });
  });

  it("tracks a failed video and still asks the question", async () => {
    const t = await populated();
    void t.controller.play(testGig);
    t.controller.videoFailed();
    t.controller.videoFailed();
    expect(t.controller.getState().player?.kind).toBe("videoFailed");
    expect(t.names().filter((name) => name === "error_occurred")).toHaveLength(1);
  });
});

describe("answering", () => {
  it("completes the gig, tracks it and asks the shell for a haptic", async () => {
    const t = await atQuestion();
    const answered = t.controller.answer("opt_yes");
    expect(t.controller.getState().player?.kind).toBe("processing");
    t.completions[0]?.resolve(completion);
    await answered;
    expect(t.api.completeEngagement).toHaveBeenCalledWith("eng_1", {
      startToken: "stk_1",
      answerOptionId: "opt_yes",
      idempotencyKey: "key_1",
      clientCompletedAt: new Date(1_000_000).toISOString(),
    });
    expect(t.controller.getState().player).toEqual({
      kind: "completed",
      gig: testGig,
      creditsEarned: 5,
      balanceCredits: 25,
    });
    expect(lastOf(t.tracked)).toEqual({
      name: "gig_completed",
      deliveryId: "dlv_1",
      engagementId: "eng_1",
      properties: { creditsEarned: 5 },
    });
    expect(t.shell.callsNamed("haptic")).toEqual([{ kind: "success" }]);
    expect(lastOf(t.shell.callsNamed("setBackLocked"))).toEqual({ locked: false });
  });

  it("sends one completion however many times the answer is tapped", async () => {
    const t = await atQuestion();
    void t.controller.answer("opt_yes");
    void t.controller.answer("opt_yes");
    void t.controller.answer("opt_no");
    expect(t.api.completeEngagement).toHaveBeenCalledOnce();
  });

  it("hands a retryable failure to the shell's offline queue", async () => {
    const t = await atQuestion();
    const answered = t.controller.answer("opt_yes");
    t.completions[0]?.reject(apiError("NETWORK_ERROR", true));
    await answered;
    expect(t.shell.callsNamed("queueCompletion")).toEqual([
      {
        engagementId: "eng_1",
        request: {
          startToken: "stk_1",
          answerOptionId: "opt_yes",
          idempotencyKey: "key_1",
          clientCompletedAt: new Date(1_000_000).toISOString(),
        },
      },
    ]);
    expect(t.controller.getState().player).toEqual({ kind: "queued", gig: testGig });
  });

  it("shows a failure when the shell cannot queue it", async () => {
    const t = await atQuestion();
    t.shell.failing.add("queueCompletion");
    const answered = t.controller.answer("opt_yes");
    t.completions[0]?.reject(apiError("NETWORK_ERROR", true));
    await answered;
    expect(t.controller.getState().player).toEqual({ kind: "rejected", gig: testGig, reason: "unavailable" });
  });

  it("does not queue a refused completion", async () => {
    const t = await atQuestion();
    const answered = t.controller.answer("opt_yes");
    t.completions[0]?.reject(apiError("FRAUD_DETECTED"));
    await answered;
    expect(t.shell.callsNamed("queueCompletion")).toEqual([]);
    expect(t.controller.getState().player).toEqual({ kind: "rejected", gig: testGig, reason: "fraud" });
    expect(lastOf(t.tracked)).toMatchObject({
      properties: { stage: "complete_engagement", errorCode: "FRAUD_DETECTED" },
    });
  });
});

describe("closing the player", () => {
  it("tracks an abandon before the answer and unlocks back", async () => {
    const t = await atQuestion();
    t.controller.closePlayer();
    expect(t.controller.getState().player).toBeUndefined();
    expect(lastOf(t.tracked)).toEqual({ name: "gig_abandoned", deliveryId: "dlv_1", engagementId: "eng_1" });
    expect(lastOf(t.shell.callsNamed("setBackLocked"))).toEqual({ locked: false });
  });

  it("ignores answers that arrive after it closed", async () => {
    const t = await populated();
    const playing = t.controller.play(testGig);
    t.controller.closePlayer();
    t.engagements[0]?.resolve(testEngagement);
    await playing;
    expect(t.controller.getState().player).toBeUndefined();
    expect(t.names()).not.toContain("gig_started");
  });

  it("does not track an abandon after the gig completed", async () => {
    const t = await atQuestion();
    const answered = t.controller.answer("opt_yes");
    t.completions[0]?.resolve(completion);
    await answered;
    t.controller.closePlayer();
    expect(t.names()).not.toContain("gig_abandoned");
  });

  it("loads more gigs when the last one on screen was played", async () => {
    const t = await populated([testGig]);
    void t.controller.play(testGig);
    expect(t.controller.getState().zone.kind).toBe("empty");
    t.controller.closePlayer();
    expect(t.api.requestGigs).toHaveBeenCalledTimes(2);
  });

  it("keeps the remaining gigs without reloading", async () => {
    const t = await populated();
    void t.controller.play(testGig);
    t.controller.closePlayer();
    expect(t.api.requestGigs).toHaveBeenCalledOnce();
  });
});

it("stops tracking and telling subscribers once disposed", async () => {
  const t = await populated();
  const listener = vi.fn();
  t.controller.subscribe(listener);
  t.controller.setGigVisible("dlv_1", true);
  t.controller.dispose();
  expect(t.timers.pendingDelaysMs()).toEqual([]);
  void t.controller.loadZone();
  expect(listener).not.toHaveBeenCalled();
});
