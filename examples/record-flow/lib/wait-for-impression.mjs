import { adminCall } from "./admin-call.mjs";

const pollIntervalMs = 5_000;
const dayMs = 86_400_000;

// Waits until the campaign's report counts an impression: the Gig UI sends
// events in batches and the worker rolls them up every
// MOBTALE_EVENT_ROLLUP_INTERVAL, so reports shot straight after the gig show
// none. Resolves false after reportWaitSeconds instead of failing the run.
export async function waitForImpression(config, campaignId, call = adminCall, sleep = defaultSleep, nowMs = Date.now) {
  const deadline = nowMs() + config.reportWaitSeconds * 1000;
  const from = new Date(nowMs() - dayMs).toISOString().slice(0, 10);
  const to = new Date(nowMs() + dayMs).toISOString().slice(0, 10);
  const path = `/v1/dashboard/reports/performance?environment=sandbox&campaignId=${campaignId}&from=${from}&to=${to}`;
  for (;;) {
    const report = await call(config, "GET", path);
    if ((report.totals?.impressions ?? 0) > 0) return true;
    if (nowMs() >= deadline) return false;
    await sleep(pollIntervalMs);
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
