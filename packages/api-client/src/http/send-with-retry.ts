import type { ApiContext } from "../client/api-context.js";
import { ApiError } from "../client/api-error.js";
import { newRequestId } from "../ids/new-request-id.js";
import { backoffDelayMs } from "./backoff-delay-ms.js";
import { sendOnce, type HttpMethod } from "./send-once.js";

// One request id across attempts, so the server can tie retries together.
export async function sendWithRetry<T>(
  context: ApiContext,
  method: HttpMethod,
  path: string,
  body?: unknown,
): Promise<T> {
  const requestId = newRequestId();
  for (let attempt = 1; ; attempt++) {
    try {
      return await sendOnce<T>(context, method, path, requestId, body);
    } catch (error) {
      const canRetry = error instanceof ApiError && error.retryable && attempt < context.retryPolicy.maxAttempts;
      if (!canRetry) throw error;
      await context.sleep(error.retryAfterMs ?? backoffDelayMs(context.retryPolicy, attempt, context.random));
    }
  }
}
