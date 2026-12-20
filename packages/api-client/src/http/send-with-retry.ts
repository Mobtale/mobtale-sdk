import type { ApiContext } from "../client/api-context.js";
import { ApiError } from "../client/api-error.js";
import { newRequestId } from "../ids/new-request-id.js";
import type { SendOptions } from "../types/send-options.js";
import { backoffDelayMs } from "./backoff-delay-ms.js";
import { sendOnce, type HttpMethod } from "./send-once.js";

// One request id across attempts, so the server can tie retries together.
// An expired session is renewed once and the request sent again, outside the retry budget.
export async function sendWithRetry<T>(
  context: ApiContext,
  method: HttpMethod,
  path: string,
  body?: unknown,
  options: SendOptions = {},
): Promise<T> {
  const requestId = newRequestId();
  let renewed = false;
  for (let attempt = 1; ; attempt++) {
    try {
      return await sendOnce<T>(context, method, path, requestId, body, options);
    } catch (error) {
      if (error instanceof ApiError && error.code === "SESSION_EXPIRED" && !renewed) {
        renewed = true;
        if (await context.renewSession()) {
          attempt--;
          continue;
        }
        throw error;
      }
      const canRetry = error instanceof ApiError && error.retryable && attempt < context.retryPolicy.maxAttempts;
      if (!canRetry) throw error;
      await context.sleep(error.retryAfterMs ?? backoffDelayMs(context.retryPolicy, attempt, context.random));
    }
  }
}
