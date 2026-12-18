import { expect, it } from "vitest";
import { testEngagement, testGig } from "../test/fixtures.js";
import type { GigPlayerState } from "../types/gig-player-state.js";
import { isBackLocked } from "./is-back-locked.js";

it.each<[GigPlayerState, boolean]>([
  [{ kind: "videoLoading", gig: testGig }, false],
  [{ kind: "playing", gig: testGig, progressPct: 10 }, true],
  [{ kind: "videoFailed", gig: testGig }, true],
  [{ kind: "question", gig: testGig }, true],
  [
    { kind: "processing", gig: testGig, engagement: testEngagement, answerOptionId: "opt_yes", idempotencyKey: "k" },
    true,
  ],
  [{ kind: "completed", gig: testGig, creditsEarned: 5, balanceCredits: 20 }, false],
  [{ kind: "queued", gig: testGig }, false],
  [{ kind: "rejected", gig: testGig, reason: "fraud" }, false],
])("%j → %s", (state, expected) => {
  expect(isBackLocked(state)).toBe(expected);
});
