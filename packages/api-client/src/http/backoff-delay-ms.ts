import type { RetryPolicy } from "../client/retry-policy.js";

// Full jitter: a random wait up to the exponential cap, so many clients do not retry in step.
export function backoffDelayMs(policy: RetryPolicy, attempt: number, random: () => number): number {
  const cap = Math.min(policy.maxDelayMs, policy.baseDelayMs * 2 ** (attempt - 1));
  return Math.floor(random() * cap);
}
