import type { ApiContext } from "../client/api-context.js";
import type { EngagementSession } from "../types/engagement-session.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function startEngagement(context: ApiContext, deliveryId: string): Promise<EngagementSession> {
  return sendWithRetry<EngagementSession>(context, "POST", "/v1/engagement-sessions", { deliveryId });
}
