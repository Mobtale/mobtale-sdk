import type { ApiContext } from "../client/api-context.js";
import type { SendOptions } from "../types/send-options.js";
import { ApiError } from "../client/api-error.js";
import { buildHeaders } from "./build-headers.js";
import { toApiError } from "./to-api-error.js";

export type HttpMethod = "GET" | "POST";

export async function sendOnce<T>(
  context: ApiContext,
  method: HttpMethod,
  path: string,
  requestId: string,
  body?: unknown,
  options: SendOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await context.fetch(context.baseUrl + path, {
      method,
      headers: await buildHeaders(context, requestId),
      body: body === undefined ? null : JSON.stringify(body),
      signal: AbortSignal.timeout(context.requestTimeoutMs),
      keepalive: options.keepalive ?? false,
    });
  } catch (cause) {
    const timedOut = cause instanceof DOMException && cause.name === "TimeoutError";
    throw new ApiError(timedOut ? "TIMEOUT" : "NETWORK_ERROR", String(cause), 0, true);
  }

  if (!response.ok) throw await toApiError(response);

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("MALFORMED_RESPONSE", "response body is not JSON", response.status, false);
  }
}
