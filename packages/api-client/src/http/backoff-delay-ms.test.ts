import { expect, it } from "vitest";
import { defaultRetryPolicy } from "../client/default-retry-policy.js";
import { backoffDelayMs } from "./backoff-delay-ms.js";

it("grows exponentially and never exceeds the cap", () => {
  const top = () => 0.999999;
  expect(backoffDelayMs(defaultRetryPolicy, 1, top)).toBe(999);
  expect(backoffDelayMs(defaultRetryPolicy, 2, top)).toBe(1999);
  expect(backoffDelayMs(defaultRetryPolicy, 10, top)).toBeLessThan(defaultRetryPolicy.maxDelayMs);
});
