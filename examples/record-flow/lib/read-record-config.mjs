// Reads the recording's settings from environment variables. Returns the
// problems instead of throwing, so the entry file can say exactly what to set.
export function readRecordConfig(env) {
  const problems = [];
  const read = (name, fallback) => (env[name] ?? "").trim() || fallback;
  const config = {
    apiUrl: read("MOBTALE_API_URL", "http://localhost:8080").replace(/\/+$/, ""),
    adminToken: read("MOBTALE_ADMIN_TOKEN", ""),
    dashboardUrl: read("MOBTALE_DASHBOARD_URL", "http://localhost:3000").replace(/\/+$/, ""),
    gigUiUrl: read("MOBTALE_GIG_UI_URL", "http://localhost:5173/"),
    videoUrl: read("MOBTALE_RECORD_VIDEO_URL", ""),
    thumbnailUrl: read("MOBTALE_RECORD_THUMBNAIL_URL", ""),
    videoSeconds: Number(read("MOBTALE_RECORD_VIDEO_SECONDS", "15")),
    stepPauseMs: Number(read("MOBTALE_RECORD_STEP_PAUSE_MS", "2500")),
    slowMoMs: Number(read("MOBTALE_RECORD_SLOW_MO_MS", "250")),
    typeDelayMs: Number(read("MOBTALE_RECORD_TYPE_DELAY_MS", "60")),
    formPauseMs: Number(read("MOBTALE_RECORD_FORM_PAUSE_MS", "1500")),
    reportWaitSeconds: Number(read("MOBTALE_RECORD_REPORT_WAIT_SECONDS", "420")),
    timeZone: read("MOBTALE_RECORD_TIME_ZONE", "Asia/Kolkata"),
    samplePort: Number(read("SAMPLE_PORT", "5174")),
    outDir: read("MOBTALE_RECORD_OUT_DIR", "out"),
  };
  if (!config.adminToken) problems.push("MOBTALE_ADMIN_TOKEN is required (the API's admin token)");
  if (!config.videoUrl.startsWith("https://"))
    problems.push("MOBTALE_RECORD_VIDEO_URL must be an https URL of a short MP4");
  if (!config.thumbnailUrl.startsWith("https://"))
    problems.push("MOBTALE_RECORD_THUMBNAIL_URL must be an https URL of an image");
  if (!Number.isInteger(config.videoSeconds) || config.videoSeconds < 1)
    problems.push("MOBTALE_RECORD_VIDEO_SECONDS must be the video's length in whole seconds");
  if (!Number.isInteger(config.stepPauseMs) || config.stepPauseMs < 0)
    problems.push("MOBTALE_RECORD_STEP_PAUSE_MS must be whole milliseconds, 0 or more");
  if (!Number.isInteger(config.slowMoMs) || config.slowMoMs < 0)
    problems.push("MOBTALE_RECORD_SLOW_MO_MS must be whole milliseconds, 0 or more");
  for (const [name, value] of [
    ["MOBTALE_RECORD_TYPE_DELAY_MS", config.typeDelayMs],
    ["MOBTALE_RECORD_FORM_PAUSE_MS", config.formPauseMs],
  ])
    if (!Number.isInteger(value) || value < 0) problems.push(`${name} must be whole milliseconds, 0 or more`);
  if (!Number.isInteger(config.reportWaitSeconds) || config.reportWaitSeconds < 0)
    problems.push("MOBTALE_RECORD_REPORT_WAIT_SECONDS must be whole seconds, 0 or more");
  if (!Number.isInteger(config.samplePort) || config.samplePort < 1 || config.samplePort > 65535)
    problems.push("SAMPLE_PORT must be a port number");
  return problems.length > 0 ? { ok: false, problems } : { ok: true, config };
}
