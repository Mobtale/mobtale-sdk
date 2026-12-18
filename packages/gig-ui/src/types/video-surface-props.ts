import type { HlsLibrary } from "./hls-library.js";

export type VideoSurfaceProps = {
  url: string | undefined;
  posterUrl: string;
  label: string;
  loadHls: () => Promise<HlsLibrary>;
  onReady: () => void;
  onProgress: (progressPct: number) => void;
  onEnded: () => void;
  onFailed: () => void;
};
