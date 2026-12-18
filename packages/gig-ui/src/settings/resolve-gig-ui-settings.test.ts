import { expect, it } from "vitest";
import { defaultGigUiSettings } from "./default-gig-ui-settings.js";
import { resolveGigUiSettings } from "./resolve-gig-ui-settings.js";

it("uses every default when nothing is given", () => {
  expect(resolveGigUiSettings()).toEqual(defaultGigUiSettings);
});

it("keeps valid overrides", () => {
  expect(resolveGigUiSettings({ flushIntervalMs: 5000, progressMilestonesPct: [50, 25, 50] })).toMatchObject({
    flushIntervalMs: 5000,
    progressMilestonesPct: [25, 50],
  });
});

it.each([
  [{ flushIntervalMs: 0 }],
  [{ flushIntervalMs: -1 }],
  [{ flushIntervalMs: 1.5 }],
  [{ flushIntervalMs: Number.NaN }],
  [{ progressMilestonesPct: [] }],
  [{ progressMilestonesPct: [0, 50] }],
  [{ progressMilestonesPct: [150] }],
  [{ preferredVideoHeightPx: 0 }],
  [{ impressionVisibleRatio: 0 }],
  [{ impressionVisibleRatio: 1.5 }],
  [{ bridgeTimeoutMs: -5 }],
  [{ sessionRefreshTimeoutMs: 0 }],
  [{ shellConfigTimeoutMs: 1.5 }],
])("falls back to the default for %j", (overrides) => {
  expect(resolveGigUiSettings(overrides)).toEqual(defaultGigUiSettings);
});

it("never asks for more events per request than the server takes", () => {
  expect(resolveGigUiSettings({ maxEventsPerRequest: 500 }).maxEventsPerRequest).toBe(100);
});

it("keeps a valid preferred video height", () => {
  expect(resolveGigUiSettings({ preferredVideoHeightPx: 720 }).preferredVideoHeightPx).toBe(720);
});

it("keeps a valid visibility ratio and never asks for more gigs than the server returns", () => {
  const settings = resolveGigUiSettings({ impressionVisibleRatio: 1, maxGigsPerRequest: 10 });
  expect(settings.impressionVisibleRatio).toBe(1);
  expect(settings.maxGigsPerRequest).toBe(3);
});
