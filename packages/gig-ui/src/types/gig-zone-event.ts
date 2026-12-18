import type { AdResponse, ApiError } from "@mobtale/api-client";

export type GigZoneEvent =
  | { type: "load" }
  | { type: "loaded"; response: AdResponse }
  | { type: "failed"; error: ApiError }
  | { type: "wentOffline" }
  | { type: "gigConsumed"; deliveryId: string };
