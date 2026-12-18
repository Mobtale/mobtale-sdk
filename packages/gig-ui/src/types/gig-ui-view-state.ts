import type { GigPlayerState } from "./gig-player-state.js";
import type { GigZoneState } from "./gig-zone-state.js";

export type GigUiViewState = {
  zone: GigZoneState;
  player?: GigPlayerState;
};
