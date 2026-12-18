import type { ApiContext } from "../client/api-context.js";
import type { CompleteEngagementRequest } from "../types/complete-engagement-request.js";
import type { EngagementCompletion } from "../types/engagement-completion.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function completeEngagement(
  context: ApiContext,
  engagementId: string,
  request: CompleteEngagementRequest,
): Promise<EngagementCompletion> {
  return sendWithRetry<EngagementCompletion>(
    context,
    "POST",
    `/v1/engagements/${encodeURIComponent(engagementId)}/complete`,
    request,
  );
}
