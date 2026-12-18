import type { AdResponse } from "@mobtale/api-client";
import type { GigZoneState } from "../types/gig-zone-state.js";

export function zoneStateForAdResponse(response: AdResponse): GigZoneState {
  if (response.gigs.length > 0) return { kind: "populated", gigs: response.gigs };
  const retryAt = response.retryAt === undefined ? {} : { retryAt: response.retryAt };
  switch (response.emptyReason) {
    case "DAILY_CAP_REACHED":
      return { kind: "dailyCapReached", ...retryAt };
    case "PAUSED":
      return { kind: "paused", ...retryAt };
    default:
      return { kind: "empty", ...retryAt };
  }
}
