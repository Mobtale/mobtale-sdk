import { expect, it } from "vitest";
import { apiError } from "../test/fixtures.js";
import { rejectReasonForError } from "./reject-reason-for-error.js";

it.each([
  ["FRAUD_DETECTED", "fraud"],
  ["DELIVERY_INVALID", "expired"],
  ["START_TOKEN_INVALID", "expired"],
  ["SESSION_EXPIRED", "expired"],
  ["DAILY_CAP_REACHED", "dailyCap"],
  ["BUDGET_EXHAUSTED", "unavailable"],
  ["NETWORK_ERROR", "unavailable"],
  ["MALFORMED_RESPONSE", "unavailable"],
] as const)("%s → %s", (code, expected) => {
  expect(rejectReasonForError(apiError(code))).toBe(expected);
});
