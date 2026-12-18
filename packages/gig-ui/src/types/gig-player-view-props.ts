import type { GigPlayerState } from "./gig-player-state.js";
import type { GigUiCopy } from "./gig-ui-copy.js";
import type { HlsLibrary } from "./hls-library.js";

export type GigPlayerViewProps = {
  state: GigPlayerState;
  copy: GigUiCopy;
  creditName: string;
  preferredVideoHeightPx: number;
  loadHls: () => Promise<HlsLibrary>;
  onVideoReady: () => void;
  onVideoProgress: (progressPct: number) => void;
  onVideoEnded: () => void;
  onVideoFailed: () => void;
  onAnswer: (answerOptionId: string) => void;
  onClose: () => void;
};
