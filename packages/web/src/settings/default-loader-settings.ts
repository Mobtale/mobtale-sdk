import type { LoaderSettings } from "../types/loader-settings.js";

export const defaultLoaderSettings: LoaderSettings = {
  // A completion waiting this long is dropped; the user sees nothing new by then.
  completionQueueMaxAgeMs: 24 * 60 * 60 * 1000,
  completionQueueMaxEntries: 50,
  requestTimeoutMs: 8_000,
  frameMinHeightPx: 320,
  hapticDurationMs: 20,
};
