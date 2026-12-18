import { expect, it } from "vitest";
import { apiError } from "../test/fixtures.js";
import { zoneStateForError } from "./zone-state-for-error.js";

it.each([
  ["NETWORK_ERROR", { kind: "offline" }],
  ["TIMEOUT", { kind: "offline" }],
  ["SESSION_EXPIRED", { kind: "error", code: "SESSION_EXPIRED" }],
  ["INTERNAL", { kind: "error", code: "INTERNAL" }],
] as const)("%s → %j", (code, expected) => {
  expect(zoneStateForError(apiError(code))).toEqual(expected);
});
