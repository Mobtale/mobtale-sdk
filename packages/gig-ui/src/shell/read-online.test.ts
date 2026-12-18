import { expect, it } from "vitest";
import { readOnline } from "./read-online.js";

it.each([
  [{ online: true }, true],
  [{ online: false }, false],
  [{ online: "yes" }, undefined],
  [{}, undefined],
])("%j → %s", (payload, expected) => {
  expect(readOnline(payload)).toBe(expected);
});
