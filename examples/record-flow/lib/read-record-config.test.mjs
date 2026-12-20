import { describe, expect, it } from "vitest";
import { readRecordConfig } from "./read-record-config.mjs";

const valid = {
  MOBTALE_ADMIN_TOKEN: "admin",
  MOBTALE_RECORD_VIDEO_URL: "https://cdn.example.com/ad.mp4",
  MOBTALE_RECORD_THUMBNAIL_URL: "https://cdn.example.com/ad.jpg",
};

describe("readRecordConfig", () => {
  it("fills local defaults", () => {
    const result = readRecordConfig(valid);
    expect(result.ok).toBe(true);
    expect(result.config).toMatchObject({
      apiUrl: "http://localhost:8080",
      dashboardUrl: "http://localhost:3000",
      gigUiUrl: "http://localhost:5173/",
      videoSeconds: 15,
      reportWaitSeconds: 420,
      stepPauseMs: 2500,
      slowMoMs: 250,
      typeDelayMs: 60,
      formPauseMs: 1500,
      samplePort: 5174,
      outDir: "out",
      timeZone: "Asia/Kolkata",
    });
  });

  it("names every missing or wrong setting", () => {
    const result = readRecordConfig({ MOBTALE_RECORD_VIDEO_URL: "http://x/v.mp4", MOBTALE_RECORD_VIDEO_SECONDS: "0" });
    expect(result.ok).toBe(false);
    expect(result.problems).toHaveLength(4);
  });
});
