import { describe, expect, it } from "vitest";
import { waitForImpression } from "./wait-for-impression.mjs";

const config = { reportWaitSeconds: 12 };

function fakeClock() {
  let now = Date.UTC(2026, 11, 21, 6, 0, 0);
  return { nowMs: () => now, sleep: async (ms) => void (now += ms) };
}

describe("waitForImpression", () => {
  it("asks for the campaign's sandbox report around today until it counts an impression", async () => {
    const clock = fakeClock();
    const paths = [];
    const reports = [{ totals: { impressions: 0 } }, { totals: { impressions: 1 } }];
    const call = async (_config, method, path) => {
      paths.push(`${method} ${path}`);
      return reports.shift();
    };
    await expect(waitForImpression(config, "cmp_1", call, clock.sleep, clock.nowMs)).resolves.toBe(true);
    expect(paths).toHaveLength(2);
    expect(paths[0]).toBe(
      "GET /v1/dashboard/reports/performance?environment=sandbox&campaignId=cmp_1&from=2026-12-20&to=2026-12-22",
    );
  });

  it("gives up after the wait instead of failing the recording", async () => {
    const clock = fakeClock();
    let calls = 0;
    const call = async () => {
      calls += 1;
      return { totals: { impressions: 0 } };
    };
    await expect(waitForImpression(config, "cmp_1", call, clock.sleep, clock.nowMs)).resolves.toBe(false);
    expect(calls).toBe(4);
  });
});
