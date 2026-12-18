import type { Platform } from "../types/platform.js";
import type { RetryPolicy } from "./retry-policy.js";

export type ApiContext = {
  baseUrl: string;
  sdkVersion: string;
  platform: Platform;
  deviceId: string;
  getSessionToken: () => string | Promise<string>;
  renewSession: () => Promise<boolean>;
  requestTimeoutMs: number;
  retryPolicy: RetryPolicy;
  fetch: typeof fetch;
  random: () => number;
  sleep: (ms: number) => Promise<void>;
};
