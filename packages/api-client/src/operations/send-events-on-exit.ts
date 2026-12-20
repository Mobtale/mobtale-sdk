import type { ApiContext } from "../client/api-context.js";
import { sendOnce } from "../http/send-once.js";
import { newRequestId } from "../ids/new-request-id.js";
import type { EventBatchResult } from "../types/event-batch-result.js";
import type { SdkEvent } from "../types/sdk-event.js";

// Sends events while the page is closing. The browser finishes a keepalive request
// after the page is gone, so it is sent once, with no retry or session renewal.
// Keepalive bodies are capped at 64 KB, so callers keep batches under that.
export function sendEventsOnExit(context: ApiContext, events: SdkEvent[]): Promise<EventBatchResult> {
  return sendOnce<EventBatchResult>(context, "POST", "/v1/events:batch", newRequestId(), { events }, true);
}
