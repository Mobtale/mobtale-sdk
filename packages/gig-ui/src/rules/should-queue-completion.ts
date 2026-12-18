import type { ApiError } from "@mobtale/api-client";

// The client has already retried and renewed the session; what is still retryable, or
// still waits on a fresh session, goes to the shell's offline queue to be sent later.
export function shouldQueueCompletion(error: ApiError): boolean {
  if (error.code === "SESSION_EXPIRED") return true;
  return error.retryable && error.code !== "FRAUD_DETECTED";
}
