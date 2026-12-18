export function isImpressionDue(visibleSinceMs: number, nowMs: number, impressionVisibleMs: number): boolean {
  return nowMs - visibleSinceMs >= impressionVisibleMs;
}
