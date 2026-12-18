import { expect, it } from "vitest";
import { safeFontFamily } from "./safe-font-family.js";

it.each([
  ["Inter, sans-serif", "Inter, sans-serif"],
  ["'Noto Sans', sans-serif", "'Noto Sans', sans-serif"],
  [undefined, "fallback"],
  ["  ", "fallback"],
  ["Inter; color: red", "fallback"],
  ["url(https://x)", "fallback"],
])("%s → %s", (value, expected) => {
  expect(safeFontFamily(value, "fallback")).toBe(expected);
});
