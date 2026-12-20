export type GigUiSettings = {
  flushIntervalMs: number;
  flushAtEventCount: number;
  maxEventsPerRequest: number;
  maxQueuedEvents: number;
  keepaliveMaxBytes: number;
  impressionVisibleMs: number;
  progressMilestonesPct: readonly number[];
  preferredVideoHeightPx: number;
  impressionVisibleRatio: number;
  maxGigsPerRequest: number;
  bridgeTimeoutMs: number;
  sessionRefreshTimeoutMs: number;
  shellConfigTimeoutMs: number;
};
