import { zoneStateForAdResponse } from "../rules/zone-state-for-ad-response.js";
import { zoneStateForError } from "../rules/zone-state-for-error.js";
import type { GigZoneEvent } from "../types/gig-zone-event.js";
import type { GigZoneState } from "../types/gig-zone-state.js";

export function nextGigZoneState(state: GigZoneState, event: GigZoneEvent): GigZoneState {
  switch (event.type) {
    case "load":
      return { kind: "loading" };
    case "loaded":
      return zoneStateForAdResponse(event.response);
    case "failed":
      return zoneStateForError(event.error);
    case "wentOffline":
      // Gigs already on screen stay; starting one will fail into the player's own state.
      return state.kind === "populated" ? state : { kind: "offline" };
    case "gigConsumed": {
      if (state.kind !== "populated") return state;
      const gigs = state.gigs.filter((gig) => gig.deliveryId !== event.deliveryId);
      return gigs.length > 0 ? { kind: "populated", gigs } : { kind: "empty" };
    }
  }
}
