import type { Session } from "./session.js";

export type SendQueuedCompletionOptions = {
  fetch: typeof fetch;
  session: Session;
  sdkVersion: string;
  requestId: string;
  timeoutMs: number;
};
