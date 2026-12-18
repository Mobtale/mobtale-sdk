import type { GigUiSettings } from "../types/gig-ui-settings.js";

export const defaultGigUiSettings: GigUiSettings = {
  flushIntervalMs: 10_000,
  flushAtEventCount: 10,
  // The server takes at most 100 events per batch (EventBatch.maxItems).
  maxEventsPerRequest: 100,
  maxQueuedEvents: 500,
  impressionVisibleMs: 1_000,
  progressMilestonesPct: [25, 50, 75, 100],
  // 480p starts fast on 4G and on low-end Android.
  preferredVideoHeightPx: 480,
};
