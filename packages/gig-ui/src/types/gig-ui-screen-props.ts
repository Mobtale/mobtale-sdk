import type { GigUiController } from "../app/gig-ui-controller.js";
import type { GigUiCopy } from "./gig-ui-copy.js";
import type { GigUiViewState } from "./gig-ui-view-state.js";
import type { HlsLibrary } from "./hls-library.js";
import type { PartnerTheme } from "./partner-theme.js";

export type GigUiScreenProps = {
  state: GigUiViewState;
  controller: Pick<
    GigUiController,
    "play" | "loadZone" | "videoReady" | "videoProgress" | "videoEnded" | "videoFailed" | "answer" | "closePlayer"
  >;
  copy: GigUiCopy;
  creditName: string;
  theme: PartnerTheme;
  prefersDark: boolean;
  preferredVideoHeightPx: number;
  loadHls: () => Promise<HlsLibrary>;
  observeCard?: (deliveryId: string, element: Element | null) => void;
};
