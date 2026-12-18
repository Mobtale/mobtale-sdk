import type { Platform } from "../types/platform.js";
import type { RetryPolicy } from "./retry-policy.js";

export type ClientOptions = {
  baseUrl: string;
  sdkVersion: string;
  platform: Platform;
  deviceId: string;
  getSessionToken: () => string | Promise<string>;
  // Called once when the server says the session expired; getSessionToken must return
  // the new token afterwards, and the request is sent again.
  refreshSessionToken?: () => Promise<string>;
  requestTimeoutMs?: number;
  retryPolicy?: RetryPolicy;
  fetch?: typeof fetch;
  random?: () => number;
  sleep?: (ms: number) => Promise<void>;
};
