import type { AdRequest } from "../types/ad-request.js";
import type { AdResponse } from "../types/ad-response.js";
import type { ApiContext } from "../client/api-context.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function requestGigs(context: ApiContext, request: AdRequest): Promise<AdResponse> {
  return sendWithRetry<AdResponse>(context, "POST", "/v1/ad-requests", request);
}
