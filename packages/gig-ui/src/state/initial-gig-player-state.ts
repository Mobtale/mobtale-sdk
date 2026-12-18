import type { Gig } from "@mobtale/api-client";
import type { GigPlayerState } from "../types/gig-player-state.js";

export function initialGigPlayerState(gig: Gig): GigPlayerState {
  return { kind: "videoLoading", gig };
}
