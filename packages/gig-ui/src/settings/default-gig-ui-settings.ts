import type { GigUiSettings } from "../types/gig-ui-settings.js";

export const defaultGigUiSettings: GigUiSettings = {
  flushIntervalMs: 10_000,
  flushAtEventCount: 10,
  // The server takes at most 100 events per batch (EventBatch.maxItems).
  maxEventsPerRequest: 100,
  maxQueuedEvents: 500,
  // Browsers cap the bodies of a page's keepalive requests at 64 KB in all; this leaves room to spare.
  keepaliveMaxBytes: 60_000,
  impressionVisibleMs: 1_000,
  progressMilestonesPct: [25, 50, 75, 100],
  // 480p starts fast on 4G and on low-end Android.
  preferredVideoHeightPx: 480,
  // A card counts as seen once half of it has been on screen for impressionVisibleMs.
  impressionVisibleRatio: 0.5,
  // The server returns at most 3 gigs per ad request (AdRequest.maxGigs).
  maxGigsPerRequest: 3,
  bridgeTimeoutMs: 5_000,
  // A refresh goes through the partner's own backend, so it gets longer than other shell requests.
  sessionRefreshTimeoutMs: 15_000,
  // On a cache miss the web loader reads the config with an 8 s timeout; this waits a little longer.
  shellConfigTimeoutMs: 10_000,
};
