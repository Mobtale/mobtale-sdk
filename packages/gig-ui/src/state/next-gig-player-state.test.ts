import { describe, expect, it } from "vitest";
import { apiError, testEngagement, testGig } from "../test/fixtures.js";
import type { GigPlayerEvent } from "../types/gig-player-event.js";
import type { GigPlayerState } from "../types/gig-player-state.js";
import { nextGigPlayerState } from "./next-gig-player-state.js";

const answer: GigPlayerEvent = { type: "answerSelected", answerOptionId: "opt_yes", idempotencyKey: "key_1" };
const verified: GigPlayerEvent = {
  type: "completionVerified",
  completion: { engagementId: "eng_1", status: "verified", creditsEarned: 5, balanceCredits: 25 },
};
const processing: GigPlayerState = {
  kind: "processing",
  gig: testGig,
  engagement: testEngagement,
  answerOptionId: "opt_yes",
  idempotencyKey: "key_1",
};

function run(events: GigPlayerEvent[]): GigPlayerState {
  return events.reduce(nextGigPlayerState, { kind: "videoLoading", gig: testGig } as GigPlayerState);
}

describe("nextGigPlayerState", () => {
  it("plays a gig from start to credits", () => {
    expect(
      run([
        { type: "engagementStarted", engagement: testEngagement },
        { type: "videoReady" },
        { type: "videoProgress", progressPct: 50 },
        { type: "videoEnded" },
        answer,
        verified,
      ]),
    ).toEqual({ kind: "completed", gig: testGig, creditsEarned: 5, balanceCredits: 25 });
  });

  it("tracks progress forward only, up to 100", () => {
    expect(
      run([
        { type: "videoReady" },
        { type: "videoProgress", progressPct: 60 },
        { type: "videoProgress", progressPct: 40 },
      ]),
    ).toMatchObject({ kind: "playing", progressPct: 60 });
    expect(run([{ type: "videoReady" }, { type: "videoProgress", progressPct: 140 }])).toMatchObject({
      progressPct: 100,
    });
  });

  it("keeps the engagement when it arrives after the video started", () => {
    const state = run([{ type: "videoReady" }, { type: "engagementStarted", engagement: testEngagement }]);
    expect(state).toMatchObject({ kind: "playing", engagement: testEngagement });
  });

  it("lets the poll be answered when the video fails", () => {
    const state = run([
      { type: "engagementStarted", engagement: testEngagement },
      { type: "videoReady" },
      { type: "videoFailed" },
      answer,
    ]);
    expect(state).toEqual(processing);
  });

  it("waits for the engagement before taking an answer", () => {
    expect(run([{ type: "videoReady" }, { type: "videoEnded" }, answer])).toMatchObject({ kind: "question" });
  });

  it("ignores an answer that is not one of the poll's options", () => {
    const state = run([
      { type: "engagementStarted", engagement: testEngagement },
      { type: "videoReady" },
      { type: "videoEnded" },
      { ...answer, answerOptionId: "opt_other" },
    ]);
    expect(state.kind).toBe("question");
  });

  it("does not take an answer before the video ends", () => {
    const state = run([{ type: "engagementStarted", engagement: testEngagement }, { type: "videoReady" }, answer]);
    expect(state.kind).toBe("playing");
  });

  it.each([
    ["FRAUD_DETECTED", "fraud"],
    ["DELIVERY_INVALID", "expired"],
    ["BUDGET_EXHAUSTED", "unavailable"],
  ] as const)("a start failing with %s is rejected as %s", (code, reason) => {
    expect(run([{ type: "videoReady" }, { type: "startFailed", error: apiError(code) }])).toEqual({
      kind: "rejected",
      gig: testGig,
      reason,
    });
  });

  it("queues a completion the shell will send later", () => {
    expect(nextGigPlayerState(processing, { type: "completionQueued" })).toEqual({ kind: "queued", gig: testGig });
  });

  it("rejects a completion the server refused, without saying why", () => {
    expect(nextGigPlayerState(processing, { type: "completionFailed", error: apiError("FRAUD_DETECTED") })).toEqual({
      kind: "rejected",
      gig: testGig,
      reason: "fraud",
    });
  });

  it.each<GigPlayerEvent>([
    { type: "videoReady" },
    { type: "videoEnded" },
    { type: "videoFailed" },
    { type: "startFailed", error: apiError("INTERNAL") },
    { type: "engagementStarted", engagement: testEngagement },
    answer,
  ])("never moves back from processing on %j", (event) => {
    expect(nextGigPlayerState(processing, event)).toBe(processing);
  });

  it.each<GigPlayerEvent>([verified, { type: "completionQueued" }, { type: "videoProgress", progressPct: 10 }])(
    "ignores %j before an answer",
    (event) => {
      const state: GigPlayerState = { kind: "videoLoading", gig: testGig };
      expect(nextGigPlayerState(state, event)).toBe(state);
    },
  );

  it("stays completed when a late failure arrives", () => {
    const done: GigPlayerState = { kind: "completed", gig: testGig, creditsEarned: 5, balanceCredits: 25 };
    expect(nextGigPlayerState(done, { type: "completionFailed", error: apiError("INTERNAL") })).toBe(done);
  });
});
