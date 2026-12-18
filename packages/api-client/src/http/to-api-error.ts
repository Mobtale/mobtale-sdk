import { ApiError } from "../client/api-error.js";
import type { ErrorBody } from "../types/error-body.js";
import { retryAfterMs } from "./retry-after-ms.js";

export async function toApiError(response: Response): Promise<ApiError> {
  const retryAfter = retryAfterMs(response.headers.get("Retry-After"));
  const body = (await response.json().catch(() => undefined)) as Partial<ErrorBody> | undefined;
  if (!body?.code) {
    return new ApiError(
      "MALFORMED_RESPONSE",
      `HTTP ${response.status} without an error body`,
      response.status,
      response.status >= 500,
      undefined,
      retryAfter,
    );
  }
  return new ApiError(
    body.code,
    body.message ?? "",
    response.status,
    body.retryable ?? false,
    body.requestId,
    retryAfter,
  );
}
