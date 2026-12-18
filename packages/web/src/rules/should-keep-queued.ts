// The server deduplicates completions by idempotency key, so resending is safe.
// 401 waits for a fresh session from the next init(); other refusals are final.
export function shouldKeepQueued(status: number): boolean {
  return status === 401 || status === 408 || status === 429 || status >= 500;
}
