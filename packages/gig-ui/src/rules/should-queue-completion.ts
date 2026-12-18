import type { ApiError } from "@mobtale/api-client";

// The client has already retried; what is still retryable waits in the shell's offline queue.
export function shouldQueueCompletion(error: ApiError): boolean {
  return error.retryable && error.code !== "FRAUD_DETECTED";
}
