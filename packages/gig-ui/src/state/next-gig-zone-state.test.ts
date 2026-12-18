import { describe, expect, it } from "vitest";
import { apiError, otherGig, testGig } from "../test/fixtures.js";
import type { GigZoneState } from "../types/gig-zone-state.js";
import { nextGigZoneState } from "./next-gig-zone-state.js";

const populated: GigZoneState = { kind: "populated", gigs: [testGig, otherGig] };

describe("nextGigZoneState", () => {
  it("goes to loading from any state", () => {
    expect(nextGigZoneState({ kind: "error", code: "INTERNAL" }, { type: "load" })).toEqual({ kind: "loading" });
  });

  it("shows the gigs that loaded", () => {
    expect(nextGigZoneState({ kind: "loading" }, { type: "loaded", response: { gigs: [testGig] } })).toEqual({
      kind: "populated",
      gigs: [testGig],
    });
  });

  it("shows why the zone is empty", () => {
    const response = { gigs: [], emptyReason: "PAUSED" as const, retryAt: "2026-12-18T10:00:00Z" };
    expect(nextGigZoneState({ kind: "loading" }, { type: "loaded", response })).toEqual({
      kind: "paused",
      retryAt: "2026-12-18T10:00:00Z",
    });
  });

  it.each([
    ["NETWORK_ERROR", { kind: "offline" }],
    ["INTERNAL", { kind: "error", code: "INTERNAL" }],
  ] as const)("a %s failure → %j", (code, expected) => {
    expect(nextGigZoneState({ kind: "loading" }, { type: "failed", error: apiError(code) })).toEqual(expected);
  });

  it("keeps gigs on screen when the network drops", () => {
    expect(nextGigZoneState(populated, { type: "wentOffline" })).toBe(populated);
  });

  it.each<GigZoneState>([{ kind: "loading" }, { kind: "empty" }, { kind: "error", code: "INTERNAL" }])(
    "goes offline from %j",
    (state) => {
      expect(nextGigZoneState(state, { type: "wentOffline" })).toEqual({ kind: "offline" });
    },
  );

  it("removes a gig once it is used", () => {
    expect(nextGigZoneState(populated, { type: "gigConsumed", deliveryId: "dlv_1" })).toEqual({
      kind: "populated",
      gigs: [otherGig],
    });
  });

  it("becomes empty when the last gig is used", () => {
    const one: GigZoneState = { kind: "populated", gigs: [testGig] };
    expect(nextGigZoneState(one, { type: "gigConsumed", deliveryId: "dlv_1" })).toEqual({ kind: "empty" });
  });

  it("ignores a used gig when nothing is shown", () => {
    const state: GigZoneState = { kind: "offline" };
    expect(nextGigZoneState(state, { type: "gigConsumed", deliveryId: "dlv_1" })).toBe(state);
  });
});
