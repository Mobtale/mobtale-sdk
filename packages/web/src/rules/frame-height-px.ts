import type { LoaderSettings } from "../types/loader-settings.js";

// The height the Gig UI asks for, kept between the frame's minimum and maximum.
export function frameHeightPx(payload: Record<string, unknown>, settings: LoaderSettings): number | undefined {
  const requested = payload.heightPx;
  if (typeof requested !== "number" || !Number.isFinite(requested) || requested <= 0) return undefined;
  return Math.min(Math.max(Math.ceil(requested), settings.frameMinHeightPx), settings.frameMaxHeightPx);
}
