import type { ApiContext } from "../client/api-context.js";
import type { PartnerConfig } from "../types/partner-config.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function getPartnerConfig(context: ApiContext): Promise<PartnerConfig> {
  return sendWithRetry<PartnerConfig>(context, "GET", "/v1/partner/config");
}
