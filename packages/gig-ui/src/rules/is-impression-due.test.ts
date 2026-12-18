import { expect, it } from "vitest";
import { isImpressionDue } from "./is-impression-due.js";

it.each([
  [1000, 1999, false],
  [1000, 2000, true],
  [1000, 5000, true],
])("visible since %d, now %d → %s", (since, now, expected) => {
  expect(isImpressionDue(since, now, 1000)).toBe(expected);
});
