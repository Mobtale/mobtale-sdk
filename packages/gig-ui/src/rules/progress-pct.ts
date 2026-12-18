export function progressPct(currentTimeSeconds: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0 || !Number.isFinite(currentTimeSeconds)) return 0;
  return Math.min(100, Math.max(0, Math.floor((currentTimeSeconds / durationSeconds) * 100)));
}
