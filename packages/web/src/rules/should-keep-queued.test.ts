import { expect, it } from "vitest";
import { shouldKeepQueued } from "./should-keep-queued.js";

it.each([
  [400, false],
  [403, false],
  [409, false],
  [401, true],
  [408, true],
  [429, true],
  [500, true],
  [503, true],
])("%i → %s", (status, expected) => {
  expect(shouldKeepQueued(status)).toBe(expected);
});
