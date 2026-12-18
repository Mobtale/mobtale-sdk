import { expect, it } from "vitest";
import { isAllowedUrl } from "./is-allowed-url.js";

it.each([
  ["https://gigs.mobtale.com/", true],
  ["http://localhost:5173/", true],
  ["http://127.0.0.1:8080", true],
  ["http://gigs.example.com/", false],
  ["https://user:pw@gigs.example.com/", false],
  ["https://gigs.example.com/#x", false],
  ["javascript:alert(1)", false],
  ["not a url", false],
])("%s → %s", (value, expected) => {
  expect(isAllowedUrl(value)).toBe(expected);
});
