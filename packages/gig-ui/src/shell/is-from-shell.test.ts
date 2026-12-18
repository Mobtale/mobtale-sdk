import { expect, it } from "vitest";
import { isFromShell } from "./is-from-shell.js";

const parent = {};

it.each([
  [{ source: parent, origin: "https://partner.example.com" }, true],
  [{ source: {}, origin: "https://partner.example.com" }, false],
  [{ source: parent, origin: "https://evil.example.com" }, false],
  [{ source: null, origin: "https://partner.example.com" }, false],
])("%j → %s", (event, expected) => {
  expect(isFromShell(event, parent, "https://partner.example.com")).toBe(expected);
});
