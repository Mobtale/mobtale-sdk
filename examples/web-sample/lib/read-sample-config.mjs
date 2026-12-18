import { sampleDefaults } from "./sample-defaults.mjs";

const environments = ["sandbox", "live"];

// Reads the sample's settings from environment variables. Returns the names of
// any that are missing or wrong instead of throwing, so the entry file can say
// exactly what to set.
export function readSampleConfig(env) {
  const problems = [];
  const apiSecret = env.MOBTALE_API_SECRET ?? "";
  const placementId = env.MOBTALE_PLACEMENT_ID ?? "";
  const environment = env.MOBTALE_ENVIRONMENT || sampleDefaults.environment;
  const port = Number(env.SAMPLE_PORT || sampleDefaults.port);

  if (!apiSecret) problems.push("MOBTALE_API_SECRET is required");
  if (!placementId) problems.push("MOBTALE_PLACEMENT_ID is required");
  if (!environments.includes(environment)) problems.push("MOBTALE_ENVIRONMENT must be sandbox or live");
  if (!Number.isInteger(port) || port < 1 || port > 65535) problems.push("SAMPLE_PORT must be a port number");

  const apiBaseUrl = (env.MOBTALE_API_URL || sampleDefaults.apiBaseUrls[environment] || "").replace(/\/+$/, "");
  if (environments.includes(environment) && !isHttpUrl(apiBaseUrl))
    problems.push("MOBTALE_API_URL must be an http(s) URL");

  const gigUiUrl = env.MOBTALE_GIG_UI_URL || undefined;
  if (gigUiUrl !== undefined && !isHttpUrl(gigUiUrl)) problems.push("MOBTALE_GIG_UI_URL must be an http(s) URL");

  if (problems.length > 0) return { ok: false, problems };
  return {
    ok: true,
    config: {
      apiSecret,
      placementId,
      environment,
      apiBaseUrl,
      gigUiUrl,
      host: env.SAMPLE_HOST || sampleDefaults.host,
      port,
      partnerUserRef: env.SAMPLE_PARTNER_USER_REF || sampleDefaults.partnerUserRef,
      requestTimeoutMs: sampleDefaults.requestTimeoutMs,
    },
  };
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
