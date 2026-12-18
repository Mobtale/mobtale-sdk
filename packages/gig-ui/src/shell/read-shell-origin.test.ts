import { expect, it } from "vitest";
import { readShellOrigin } from "./read-shell-origin.js";

it.each([
  ["?shellOrigin=https%3A%2F%2Fpartner.example.com", "https://partner.example.com"],
  ["?shellOrigin=http%3A%2F%2Flocalhost%3A5173", "http://localhost:5173"],
  ["?shellOrigin=http%3A%2F%2Fpartner.example.com", undefined],
  ["?shellOrigin=https%3A%2F%2Fpartner.example.com%2Fpath", undefined],
  ["?shellOrigin=*", undefined],
  ["?shellOrigin=javascript%3Aalert(1)", undefined],
  ["", undefined],
])("%s → %s", (search, expected) => {
  expect(readShellOrigin(search)).toBe(expected);
});
