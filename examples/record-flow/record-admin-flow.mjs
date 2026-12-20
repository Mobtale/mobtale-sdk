// Records the Super Admin's whole job in the dashboard, every step through the
// UI: brands, a publisher with its app, placement, sandbox key and blocked
// brand, a campaign from draft to funded and approved, a publisher dashboard
// user, then a gig played with the key the UI issued, an emergency stop and
// its clearing, pausing and resuming the campaign, the reports, and ending
// the campaign with its refund. Output goes to MOBTALE_RECORD_OUT_DIR/super-admin.
import { readRecordConfig } from "./lib/read-record-config.mjs";
import { signInToDashboard } from "./lib/sign-in-to-dashboard.mjs";
import { startRecording } from "./lib/start-recording.mjs";
import { startSampleServer } from "./lib/start-sample-server.mjs";
import { toDatetimeLocal } from "./lib/to-datetime-local.mjs";
import { waitForImpression } from "./lib/wait-for-impression.mjs";

const result = readRecordConfig(process.env);
if (!result.ok) {
  for (const problem of result.problems) console.error(problem);
  process.exit(1);
}
const config = result.config;
const runId = Date.now().toString(36);
const outDir = `${config.outDir}/super-admin`;
const names = {
  brand: `Acme Foods ${runId}`,
  rivalBrand: `Rival Snacks ${runId}`,
  publisher: `Demo Rewards ${runId}`,
  app: `Demo web app ${runId}`,
  placement: `Rewards wall ${runId}`,
  campaign: `Acme summer poll ${runId}`,
  publisherUser: `Publisher ops ${runId}`,
};

const { context, page, snap, stop } = await startRecording(config, outDir);
const dashboard = (path) => page.goto(`${config.dashboardUrl}${path}`);
const form = (heading) => page.locator("form", { has: page.getByRole("heading", { name: heading, exact: true }) });
// Types like a person, so the video shows each field being filled in.
const typeInto = async (target, text) => {
  const field = typeof target === "string" ? page.locator(target) : target;
  await field.click();
  await field.pressSequentially(text, { delay: config.typeDelayMs });
};
// Leaves a filled-in form on screen for a moment before it is sent.
const pressWhenFilled = async (locator) => {
  await page.waitForTimeout(config.formPauseMs);
  await locator.click();
};
// A form posts a server action that redirects to ?done=... or ?error=CODE.
const submit = async (locator) => {
  await Promise.all([
    page.waitForResponse((response) => response.request().method() === "POST"),
    pressWhenFilled(locator),
  ]);
  await page.waitForLoadState();
  const error = new URL(page.url()).searchParams.get("error");
  if (error) throw new Error(`the dashboard answered ${error} at ${page.url()}`);
};
const shownSecret = async (summary) => {
  const input = page.getByRole("status").getByRole("textbox", { name: summary });
  await input.waitFor({ timeout: 15_000 });
  return input.inputValue();
};
const lastPathPart = () => new URL(page.url()).pathname.split("/").pop();
let sample;

try {
  await signInToDashboard(page, config, config.adminToken);
  await snap("overview");

  await dashboard("/admin/brands");
  await snap("brands");
  for (const name of [names.brand, names.rivalBrand]) {
    await typeInto("#brandName", name);
    await submit(page.getByRole("button", { name: "Add brand" }));
    await page.getByRole("cell", { name }).waitFor();
  }
  await snap("brands-added");

  await dashboard("/admin/publishers");
  await typeInto("#publisherName", names.publisher);
  await submit(page.getByRole("button", { name: "Add publisher" }));
  await snap("publisher-added");
  await Promise.all([
    page.waitForURL(/\/admin\/publishers\/pub_/),
    page.getByRole("link", { name: names.publisher }).click(),
  ]);
  const publisherId = lastPathPart();

  await typeInto("#appName", names.app);
  await page.selectOption("#platform", "web");
  await submit(page.getByRole("button", { name: "Add app" }));
  await page.getByRole("link", { name: names.app }).waitFor();
  const blockForm = form("Block a brand");
  await blockForm.locator("#brandId").selectOption({ label: names.rivalBrand });
  await blockForm.getByRole("checkbox").check();
  await submit(blockForm.getByRole("button", { name: "Block brand" }));
  await snap("publisher-app-added-rival-blocked");

  await Promise.all([page.waitForURL(/\/admin\/apps\/app_/), page.getByRole("link", { name: names.app }).click()]);
  await typeInto("#placementName", names.placement);
  await submit(page.getByRole("button", { name: "Add placement" }));
  const placementRow = page.getByRole("row", { name: new RegExp(names.placement) });
  const placementId = (await placementRow.locator("code").innerText()).trim();
  await page.selectOption("#environment", "sandbox");
  await pressWhenFilled(page.getByRole("button", { name: "Issue key" }));
  const sandboxSecret = await shownSecret("New sandbox API key");
  await snap("app-placement-and-sandbox-key");

  await dashboard("/admin/campaigns/new");
  const startsAt = toDatetimeLocal(new Date(Date.now() - 60_000), config.timeZone);
  const endsAt = toDatetimeLocal(new Date(Date.now() + 86_400_000), config.timeZone);
  await page.selectOption("#brandId", { label: names.brand });
  await typeInto("#campaignName", names.campaign);
  await page.selectOption("#gigType", "video_poll");
  await typeInto("#priceRupees", "10");
  await typeInto("#rewardCredits", "5");
  await page.fill("#startsAt", startsAt);
  await page.fill("#endsAt", endsAt);
  await page.getByRole("checkbox", { name: new RegExp(names.placement) }).check();
  await typeInto("#durationSeconds", String(config.videoSeconds));
  await typeInto("#thumbnailUrl", config.thumbnailUrl);
  await typeInto(page.locator('input[name="renditionHeightPx"]').first(), "480");
  await typeInto(page.locator('input[name="renditionUrl"]').first(), config.videoUrl);
  await typeInto("#pollQuestion", "Would you try Acme's new snack?");
  await typeInto("#pollOptions", "Yes\nMaybe\nNo");
  await snap("campaign-form");
  await Promise.all([
    page.waitForURL(/\/admin\/campaigns\/cmp_/),
    pressWhenFilled(page.getByRole("button", { name: "Save draft" })),
  ]);
  const campaignId = lastPathPart();
  await snap("campaign-draft");

  const fundForm = form("Add budget");
  await typeInto(fundForm.locator("#amountRupees"), "1000");
  await fundForm.getByRole("checkbox").check();
  await submit(fundForm.getByRole("button", { name: "Add budget" }));
  await snap("campaign-funded");
  const statusAction = async (label, shotName) => {
    const statusForm = form("Status");
    await statusForm.getByRole("checkbox").check();
    await submit(statusForm.getByRole("button", { name: label }));
    await snap(shotName);
  };
  await statusAction("Approve", "campaign-approved");

  await dashboard("/admin/users");
  await typeInto("#userName", names.publisherUser);
  await page.selectOption("#role", "publisher");
  await page.selectOption("#userPublisherId", { label: names.publisher });
  await pressWhenFilled(page.getByRole("button", { name: "Add user" }));
  const publisherToken = await shownSecret(new RegExp(`Sign-in token for ${names.publisherUser}`));
  await snap("publisher-user-added");

  sample = await startSampleServer(config, { sandboxSecret, placementId });
  await page.goto(`http://127.0.0.1:${config.samplePort}/`);
  const zone = page.frameLocator("iframe");
  await zone.getByRole("button", { name: "Start" }).waitFor({ timeout: 15_000 });
  await page.getByText("sdkEvent gig_impression").waitFor({ timeout: 15_000 });
  await snap("partner-site-gig-zone");
  await zone.getByRole("button", { name: "Start" }).click();
  await zone.getByRole("button", { name: "Yes" }).waitFor({ timeout: (config.videoSeconds + 20) * 1000 });
  await snap("poll-question");
  await zone.getByRole("button", { name: "Yes" }).click();
  await zone.getByText("You earned").waitFor({ timeout: 15_000 });
  await snap("credits-earned");

  await dashboard("/admin");
  const stopForm = form("Stop all gig delivery");
  await typeInto(stopForm.locator("#reason"), "Recording a drill: checking the emergency stop.");
  await stopForm.getByRole("checkbox").check();
  await submit(stopForm.getByRole("button", { name: "Stop delivery" }));
  await snap("delivery-stopped");
  const clearForm = form("Delivery is stopped");
  await clearForm.getByRole("checkbox").check();
  await submit(clearForm.getByRole("button", { name: "Clear the stop" }));
  await snap("delivery-resumed");

  await dashboard(`/admin/campaigns/${campaignId}`);
  await statusAction("Pause", "campaign-paused");
  await statusAction("Resume", "campaign-resumed");

  console.log(`waiting up to ${config.reportWaitSeconds}s for the reports to count the impression`);
  if (!(await waitForImpression(config, campaignId)))
    console.warn("the reports still count no impression; is the worker running?");
  await dashboard("/admin/reports?environment=sandbox");
  await snap("reports");

  await dashboard(`/admin/campaigns/${campaignId}`);
  await statusAction("End and refund", "campaign-ended-and-refunded");
  await dashboard("/admin/campaigns");
  await snap("campaigns");

  await context.clearCookies();
  await signInToDashboard(page, config, publisherToken);
  await snap("publisher-user-signed-in");
  console.log("ids", { publisherId, placementId, campaignId });
} finally {
  await stop();
  sample?.kill();
}
console.log(`done: screenshots and a .webm video are in ${outDir}`);
