import type { AdRequest } from "../types/ad-request.js";
import type { AdResponse } from "../types/ad-response.js";
import type { CompleteEngagementRequest } from "../types/complete-engagement-request.js";
import type { CreditBalance } from "../types/credit-balance.js";
import type { CreditTransactionPage } from "../types/credit-transaction-page.js";
import type { EngagementCompletion } from "../types/engagement-completion.js";
import type { EngagementSession } from "../types/engagement-session.js";
import type { EventBatchResult } from "../types/event-batch-result.js";
import type { PartnerConfig } from "../types/partner-config.js";
import type { SdkEvent } from "../types/sdk-event.js";
import type { SendOptions } from "../types/send-options.js";

export type MobtaleApiClient = {
  getPartnerConfig(): Promise<PartnerConfig>;
  requestGigs(request: AdRequest): Promise<AdResponse>;
  startEngagement(deliveryId: string): Promise<EngagementSession>;
  completeEngagement(engagementId: string, request: CompleteEngagementRequest): Promise<EngagementCompletion>;
  getCreditBalance(): Promise<CreditBalance>;
  listCreditTransactions(cursor?: string): Promise<CreditTransactionPage>;
  sendEvents(events: SdkEvent[], options?: SendOptions): Promise<EventBatchResult>;
};
