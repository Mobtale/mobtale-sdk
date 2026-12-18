import { expect, it } from "vitest";
import { isHexColor } from "./is-hex-color.js";

it.each([
  ["#5B3DF5", true],
  ["#5b3df5", true],
  ["#FFF", false],
  ["red", false],
  ["#5B3DF5; background: url(x)", false],
  [undefined, false],
])("%s → %s", (value, expected) => {
  expect(isHexColor(value)).toBe(expected);
});
