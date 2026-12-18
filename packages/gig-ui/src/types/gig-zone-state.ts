import type { ApiErrorCode, Gig } from "@mobtale/api-client";

export type GigZoneState =
  | { kind: "loading" }
  | { kind: "populated"; gigs: Gig[] }
  | { kind: "empty"; retryAt?: string }
  | { kind: "dailyCapReached"; retryAt?: string }
  | { kind: "paused"; retryAt?: string }
  | { kind: "offline" }
  | { kind: "error"; code: ApiErrorCode };
