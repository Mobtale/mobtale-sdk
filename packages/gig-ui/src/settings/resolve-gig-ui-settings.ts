import type { GigUiSettings } from "../types/gig-ui-settings.js";
import { defaultGigUiSettings } from "./default-gig-ui-settings.js";

export function resolveGigUiSettings(overrides: Partial<GigUiSettings> = {}): GigUiSettings {
  const defaults = defaultGigUiSettings;
  return {
    flushIntervalMs: positiveInteger(overrides.flushIntervalMs, defaults.flushIntervalMs),
    flushAtEventCount: positiveInteger(overrides.flushAtEventCount, defaults.flushAtEventCount),
    maxEventsPerRequest: Math.min(
      positiveInteger(overrides.maxEventsPerRequest, defaults.maxEventsPerRequest),
      defaults.maxEventsPerRequest,
    ),
    maxQueuedEvents: positiveInteger(overrides.maxQueuedEvents, defaults.maxQueuedEvents),
    exitBatchMaxBytes: Math.min(
      positiveInteger(overrides.exitBatchMaxBytes, defaults.exitBatchMaxBytes),
      defaults.exitBatchMaxBytes,
    ),
    impressionVisibleMs: positiveInteger(overrides.impressionVisibleMs, defaults.impressionVisibleMs),
    progressMilestonesPct: milestones(overrides.progressMilestonesPct, defaults.progressMilestonesPct),
    preferredVideoHeightPx: positiveInteger(overrides.preferredVideoHeightPx, defaults.preferredVideoHeightPx),
    impressionVisibleRatio: ratio(overrides.impressionVisibleRatio, defaults.impressionVisibleRatio),
    maxGigsPerRequest: Math.min(
      positiveInteger(overrides.maxGigsPerRequest, defaults.maxGigsPerRequest),
      defaults.maxGigsPerRequest,
    ),
    bridgeTimeoutMs: positiveInteger(overrides.bridgeTimeoutMs, defaults.bridgeTimeoutMs),
    sessionRefreshTimeoutMs: positiveInteger(overrides.sessionRefreshTimeoutMs, defaults.sessionRefreshTimeoutMs),
    shellConfigTimeoutMs: positiveInteger(overrides.shellConfigTimeoutMs, defaults.shellConfigTimeoutMs),
  };
}

function positiveInteger(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isInteger(value) && value > 0 ? value : fallback;
}

function ratio(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value > 0 && value <= 1 ? value : fallback;
}

function milestones(value: readonly number[] | undefined, fallback: readonly number[]): readonly number[] {
  if (!value || value.length === 0) return fallback;
  const valid = value.every((pct) => Number.isInteger(pct) && pct > 0 && pct <= 100);
  return valid ? [...new Set(value)].sort((a, b) => a - b) : fallback;
}
