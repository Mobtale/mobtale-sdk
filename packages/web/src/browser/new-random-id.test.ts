import { expect, it } from "vitest";
import { newRandomId } from "./new-random-id.js";

it("gives 32 hex characters", () => {
  expect(newRandomId()).toMatch(/^[0-9a-f]{32}$/);
});

it("uses the random source it is given", () => {
  const zeros = { getRandomValues: <T extends ArrayBufferView | null>(array: T) => array };
  expect(newRandomId(zeros)).toBe("0".repeat(32));
});
