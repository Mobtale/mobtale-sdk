// Records the whole Mobtale flow in a real Chromium: the Super Admin's setup
// pages, a user playing a Video Poll gig on the partner site, and the reports
// and earnings afterwards. Screenshots and a video go to MOBTALE_RECORD_OUT_DIR.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { readRecordConfig } from "./lib/read-record-config.mjs";
import { seedFlow } from "./lib/seed-flow.mjs";
import { signInToDashboard } from "./lib/sign-in-to-dashboard.mjs";
import { startSampleServer } from "./lib/start-sample-server.mjs";
import { waitForImpression } from "./lib/wait-for-impression.mjs";

const result = readRecordConfig(process.env);
if (!result.ok) {
  for (const problem of result.problems) console.error(problem);
  process.exit(1);
}
const config = result.config;
const runId = Date.now().toString(36);
await mkdir(config.outDir, { recursive: true });

const seeded = await seedFlow(config, runId);
console.log("seeded", { ...seeded, sandboxSecret: "(hidden)", publisherToken: "(hidden)" });
const sample = await startSampleServer(config, seeded);

const browser = await chromium.launch({ slowMo: config.slowMoMs });
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: config.outDir, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
let shot = 0;
const snap = async (name) => {
  shot += 1;
  const path = `${config.outDir}/${String(shot).padStart(2, "0")}-${name}.png`;
  // caret "initial": the default hides the caret by editing inputs' style,
  // which React reports as a hydration mismatch when a shot lands mid-hydration.
  await page.screenshot({ path, fullPage: true, caret: "initial" });
  console.log("saved", path);
  // Keeps each screen on the video long enough to read.
  await page.waitForTimeout(config.stepPauseMs);
};

try {
  await signInToDashboard(page, config, config.adminToken);
  await snap("admin-overview");
  for (const [name, path] of [
    ["brands", "/admin/brands"],
    ["publishers", "/admin/publishers"],
    ["publisher", `/admin/publishers/${seeded.publisherId}`],
    ["app-placements-and-keys", `/admin/apps/${seeded.appId}`],
    ["campaigns", "/admin/campaigns"],
    ["campaign", `/admin/campaigns/${seeded.campaignId}`],
  ]) {
    await page.goto(`${config.dashboardUrl}${path}`);
    await snap(name);
  }

  await page.goto(`http://127.0.0.1:${config.samplePort}/`);
  const zone = page.frameLocator("iframe");
  await zone.getByRole("button", { name: "Start" }).waitFor({ timeout: 15_000 });
  // An impression counts after the card is half visible for a second; a user
  // tapping sooner than that is never shown in the reports' impressions.
  await page.getByText("sdkEvent gig_impression").waitFor({ timeout: 15_000 });
  await snap("partner-site-gig-zone");
  await zone.getByRole("button", { name: "Start" }).click();
  await page.waitForTimeout(2_000);
  await snap("video-playing");
  await zone.getByRole("button", { name: "Yes" }).waitFor({ timeout: (config.videoSeconds + 20) * 1000 });
  await snap("poll-question");
  await zone.getByRole("button", { name: "Yes" }).click();
  await zone.getByText("You earned").waitFor({ timeout: 15_000 });
  await snap("credits-earned");
  console.log(`waiting up to ${config.reportWaitSeconds}s for the reports to count the impression`);
  if (!(await waitForImpression(config, seeded.campaignId)))
    console.warn("the reports still count no impression; is the worker running? the next shots will show 0");

  await page.goto(`${config.dashboardUrl}/admin/reports?environment=sandbox`);
  await snap("admin-reports");
  await page.goto(`${config.dashboardUrl}/admin/campaigns/${seeded.campaignId}`);
  await snap("campaign-after-gig");

  await context.clearCookies();
  await signInToDashboard(page, config, seeded.publisherToken);
  await snap("publisher-earnings");
  await page.goto(`${config.dashboardUrl}/publisher/reports?environment=sandbox`);
  await snap("publisher-reports");
} finally {
  await context.close();
  await browser.close();
  sample.kill();
}
console.log(`done: screenshots and a .webm video are in ${config.outDir}`);
