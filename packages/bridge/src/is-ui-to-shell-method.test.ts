import { expect, it } from "vitest";
import { isUiToShellMethod } from "./is-ui-to-shell-method.js";

it.each([
  ["getSession", true],
  ["queueCompletion", true],
  ["setFrameHeight", true],
  ["networkChanged", false],
  [42, false],
])("%s → %s", (name, expected) => {
  expect(isUiToShellMethod(name)).toBe(expected);
});
