import type { AdResponse } from "@mobtale/api-client";
import { expect, it } from "vitest";
import { testGig } from "../test/fixtures.js";
import { zoneStateForAdResponse } from "./zone-state-for-ad-response.js";

const retryAt = "2026-12-19T00:00:00+05:30";

it.each<[AdResponse, unknown]>([
  [{ gigs: [testGig] }, { kind: "populated", gigs: [testGig] }],
  [
    { gigs: [], emptyReason: "NO_GIGS", retryAt },
    { kind: "empty", retryAt },
  ],
  [{ gigs: [] }, { kind: "empty" }],
  [
    { gigs: [], emptyReason: "DAILY_CAP_REACHED", retryAt },
    { kind: "dailyCapReached", retryAt },
  ],
  [{ gigs: [], emptyReason: "PAUSED" }, { kind: "paused" }],
])("%j → %j", (response, expected) => {
  expect(zoneStateForAdResponse(response)).toEqual(expected);
});
