import type { ApiContext } from "../client/api-context.js";
import type { EventBatchResult } from "../types/event-batch-result.js";
import type { SdkEvent } from "../types/sdk-event.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function sendEvents(context: ApiContext, events: SdkEvent[]): Promise<EventBatchResult> {
  return sendWithRetry<EventBatchResult>(context, "POST", "/v1/events:batch", { events });
}
