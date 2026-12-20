import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

// Opens a Chromium page that records a video into outDir, and a snap()
// that saves numbered full-page screenshots and keeps each screen on the
// video for config.stepPauseMs.
export async function startRecording(config, outDir) {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ slowMo: config.slowMoMs });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: outDir, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  let shot = 0;
  const snap = async (name) => {
    shot += 1;
    const path = `${outDir}/${String(shot).padStart(2, "0")}-${name}.png`;
    // caret "initial": the default hides the caret by editing inputs' style,
    // which React reports as a hydration mismatch when a shot lands mid-hydration.
    await page.screenshot({ path, fullPage: true, caret: "initial" });
    console.log("saved", path);
    await page.waitForTimeout(config.stepPauseMs);
  };
  const stop = async () => {
    await context.close();
    await browser.close();
  };
  return { context, page, snap, stop };
}
