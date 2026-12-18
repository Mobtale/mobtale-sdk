import type { VideoRendition } from "../types/video-rendition.js";

// The tallest rendition at or below the preferred height, else the shortest one.
export function pickRendition(
  renditions: readonly VideoRendition[],
  preferredHeightPx: number,
): VideoRendition | undefined {
  const byHeight = [...renditions].sort((a, b) => a.heightPx - b.heightPx);
  const atOrBelow = byHeight.filter((rendition) => rendition.heightPx <= preferredHeightPx);
  return atOrBelow[atOrBelow.length - 1] ?? byHeight[0];
}
