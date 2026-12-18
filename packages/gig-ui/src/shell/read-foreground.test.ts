import { expect, it } from "vitest";
import { readForeground } from "./read-foreground.js";

it.each([
  [{ state: "foreground" }, true],
  [{ state: "background" }, false],
  [{ state: "paused" }, undefined],
  [{}, undefined],
])("%j → %s", (payload, expected) => {
  expect(readForeground(payload)).toBe(expected);
});
