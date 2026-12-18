import { expect, it } from "vitest";
import { progressPct } from "./progress-pct.js";

it.each([
  [0, 15, 0],
  [3.75, 15, 25],
  [7.4, 15, 49],
  [15, 15, 100],
  [16, 15, 100],
  [-1, 15, 0],
  [5, 0, 0],
  [5, Number.NaN, 0],
  [5, Number.POSITIVE_INFINITY, 0],
])("%s of %s seconds → %i%%", (current, duration, expected) => {
  expect(progressPct(current, duration)).toBe(expected);
});
