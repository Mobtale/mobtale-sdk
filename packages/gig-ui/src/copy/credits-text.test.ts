import { expect, it } from "vitest";
import { creditsText } from "./credits-text.js";

it.each([
  [5, "Coins", "5 Coins"],
  [0, "Coins", "0 Coins"],
  [125000, "Points", "1,25,000 Points"],
])("%i %s → %s", (count, name, expected) => {
  expect(creditsText(count, name)).toBe(expected);
});
