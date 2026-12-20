import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

// Runs the web sample (../web-sample) as the partner site, with the seeded
// sandbox key. Resolves once it is listening.
export function startSampleServer(config, seeded) {
  const server = fileURLToPath(new URL("../../web-sample/server.mjs", import.meta.url));
  const child = spawn(process.execPath, [server], {
    env: {
      ...process.env,
      MOBTALE_API_SECRET: seeded.sandboxSecret,
      MOBTALE_PLACEMENT_ID: seeded.placementId,
      MOBTALE_ENVIRONMENT: "sandbox",
      MOBTALE_API_URL: config.apiUrl,
      MOBTALE_GIG_UI_URL: config.gigUiUrl,
      SAMPLE_PORT: String(config.samplePort),
      SAMPLE_PARTNER_USER_REF: `record-user-${Date.now()}`,
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  return new Promise((resolve, reject) => {
    child.once("exit", (code) => reject(new Error(`web sample exited with ${code}`)));
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("Mobtale web sample")) resolve(child);
    });
  });
}
