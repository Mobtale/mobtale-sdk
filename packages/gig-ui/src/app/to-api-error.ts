import { ApiError } from "@mobtale/api-client";

// The api client only throws ApiError; anything else is a bug and is shown as a plain failure.
export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError("INTERNAL", "unexpected client error", 0, false);
}
