import { expect, it } from "vitest";
import { apiError } from "../test/fixtures.js";
import { shouldQueueCompletion } from "./should-queue-completion.js";

it.each([
  ["NETWORK_ERROR", true, true],
  ["TIMEOUT", true, true],
  ["RATE_LIMITED", true, true],
  ["INTERNAL", true, true],
  ["SESSION_EXPIRED", false, true],
  ["FRAUD_DETECTED", true, false],
  ["FRAUD_DETECTED", false, false],
  ["START_TOKEN_INVALID", false, false],
  ["INVALID_REQUEST", false, false],
] as const)("%s (retryable %s) → %s", (code, retryable, expected) => {
  expect(shouldQueueCompletion(apiError(code, retryable))).toBe(expected);
});
