import { expect, it } from "vitest";
import { testGig } from "../test/fixtures.js";
import { initialGigPlayerState } from "./initial-gig-player-state.js";

it("starts by loading the video", () => {
  expect(initialGigPlayerState(testGig)).toEqual({ kind: "videoLoading", gig: testGig });
});
