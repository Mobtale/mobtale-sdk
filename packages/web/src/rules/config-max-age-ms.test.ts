import { expect, it } from "vitest";
import { configMaxAgeMs } from "./config-max-age-ms.js";

it.each([
  [{ cacheTtlSeconds: 300 }, 300_000],
  [{ cacheTtlSeconds: 86_400 }, 3_600_000],
  [{ cacheTtlSeconds: 0 }, 0],
  [{ cacheTtlSeconds: -5 }, 0],
  [{ cacheTtlSeconds: "300" }, 0],
  [{}, 0],
])("%j → %s ms", (config, expected) => {
  expect(configMaxAgeMs(config, 3_600_000)).toBe(expected);
});
