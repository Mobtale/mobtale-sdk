import type { ErrorCode } from "../types/error-code.js";

export type ApiErrorCode = ErrorCode | "NETWORK_ERROR" | "TIMEOUT" | "MALFORMED_RESPONSE";

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status: number,
    readonly retryable: boolean,
    readonly requestId?: string,
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
