import { completeEngagement } from "../operations/complete-engagement.js";
import { getCreditBalance } from "../operations/get-credit-balance.js";
import { getPartnerConfig } from "../operations/get-partner-config.js";
import { listCreditTransactions } from "../operations/list-credit-transactions.js";
import { requestGigs } from "../operations/request-gigs.js";
import { sendEvents } from "../operations/send-events.js";
import { sendEventsOnExit } from "../operations/send-events-on-exit.js";
import { startEngagement } from "../operations/start-engagement.js";
import type { ApiContext } from "./api-context.js";
import type { ClientOptions } from "./client-options.js";
import { createSessionRenewer } from "./create-session-renewer.js";
import { defaultRetryPolicy } from "./default-retry-policy.js";
import type { MobtaleApiClient } from "./mobtale-api-client.js";

const defaultRequestTimeoutMs = 8000;

export function createApiClient(options: ClientOptions): MobtaleApiClient {
  const context: ApiContext = {
    baseUrl: options.baseUrl.replace(/\/+$/, ""),
    sdkVersion: options.sdkVersion,
    platform: options.platform,
    deviceId: options.deviceId,
    getSessionToken: options.getSessionToken,
    renewSession: createSessionRenewer(options.refreshSessionToken),
    requestTimeoutMs: options.requestTimeoutMs ?? defaultRequestTimeoutMs,
    retryPolicy: options.retryPolicy ?? defaultRetryPolicy,
    fetch: options.fetch ?? globalThis.fetch.bind(globalThis),
    random: options.random ?? Math.random,
    sleep: options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms))),
  };
  return {
    getPartnerConfig: () => getPartnerConfig(context),
    requestGigs: (request) => requestGigs(context, request),
    startEngagement: (deliveryId) => startEngagement(context, deliveryId),
    completeEngagement: (engagementId, request) => completeEngagement(context, engagementId, request),
    getCreditBalance: () => getCreditBalance(context),
    listCreditTransactions: (cursor) => listCreditTransactions(context, cursor),
    sendEvents: (events) => sendEvents(context, events),
    sendEventsOnExit: (events) => sendEventsOnExit(context, events),
  };
}
