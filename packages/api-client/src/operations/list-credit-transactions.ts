import type { ApiContext } from "../client/api-context.js";
import { sendWithRetry } from "../http/send-with-retry.js";
import type { CreditTransactionPage } from "../types/credit-transaction-page.js";

export function listCreditTransactions(context: ApiContext, cursor?: string): Promise<CreditTransactionPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return sendWithRetry<CreditTransactionPage>(context, "GET", `/v1/credits/transactions${query}`);
}
