import type { Gig } from "@mobtale/api-client";
import type { GigUiCopy } from "./gig-ui-copy.js";
import type { GigZoneState } from "./gig-zone-state.js";

export type GigZoneViewProps = {
  state: GigZoneState;
  copy: GigUiCopy;
  creditName: string;
  onPlay: (gig: Gig) => void;
  onRetry: () => void;
  observeCard?: (deliveryId: string, element: Element | null) => void;
};
