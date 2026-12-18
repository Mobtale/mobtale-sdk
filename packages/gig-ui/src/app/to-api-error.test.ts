import { ApiError } from "@mobtale/api-client";
import { expect, it } from "vitest";
import { toApiError } from "./to-api-error.js";

it("keeps an ApiError as it is", () => {
  const error = new ApiError("TIMEOUT", "slow", 0, true);
  expect(toApiError(error)).toBe(error);
});

it("turns anything else into a non-retryable INTERNAL error", () => {
  expect(toApiError(new TypeError("boom"))).toMatchObject({ code: "INTERNAL", retryable: false });
});
