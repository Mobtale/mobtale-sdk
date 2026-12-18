import type { Session } from "./session.js";

export type FetchPartnerConfigOptions = {
  fetch: typeof fetch;
  session: Session;
  sdkVersion: string;
  requestId: string;
  timeoutMs: number;
};
