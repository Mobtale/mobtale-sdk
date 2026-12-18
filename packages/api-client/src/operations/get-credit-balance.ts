import type { ApiContext } from "../client/api-context.js";
import type { CreditBalance } from "../types/credit-balance.js";
import { sendWithRetry } from "../http/send-with-retry.js";

export function getCreditBalance(context: ApiContext): Promise<CreditBalance> {
  return sendWithRetry<CreditBalance>(context, "GET", "/v1/credits/balance");
}
