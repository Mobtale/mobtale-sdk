// The server's cacheTtlSeconds decides, within the loader's own cap.
export function configMaxAgeMs(config: Record<string, unknown>, capMs: number): number {
  const ttlSeconds = config.cacheTtlSeconds;
  if (typeof ttlSeconds !== "number" || !Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return 0;
  return Math.min(Math.floor(ttlSeconds * 1000), capMs);
}
