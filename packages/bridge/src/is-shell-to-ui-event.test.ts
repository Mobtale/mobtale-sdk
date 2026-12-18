import { expect, it } from "vitest";
import { isShellToUiEvent } from "./is-shell-to-ui-event.js";

it.each([
  ["networkChanged", true],
  ["lifecycle", true],
  ["getSession", false],
  [undefined, false],
])("%s → %s", (name, expected) => {
  expect(isShellToUiEvent(name)).toBe(expected);
});
