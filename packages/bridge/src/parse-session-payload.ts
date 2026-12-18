import type { SessionPayload } from "./session-payload.js";

const platforms: ReadonlySet<string> = new Set(["android", "ios", "web"]);
const environments: ReadonlySet<string> = new Set(["sandbox", "live"]);
const maxFieldLength = 2048;

export function parseSessionPayload(payload: Record<string, unknown>): SessionPayload | null {
  const { sessionToken, deviceId, platform, environment, placementId } = payload;
  if (!isShortText(sessionToken) || !isShortText(deviceId) || !isShortText(placementId)) return null;
  if (typeof platform !== "string" || !platforms.has(platform)) return null;
  if (typeof environment !== "string" || !environments.has(environment)) return null;
  return {
    sessionToken,
    deviceId,
    placementId,
    platform: platform as SessionPayload["platform"],
    environment: environment as SessionPayload["environment"],
  };
}

function isShortText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxFieldLength;
}
