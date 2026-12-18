import type { InitOptions } from "../types/init-options.js";
import { isAllowedUrl } from "./is-allowed-url.js";

const maxTextLength = 2048;

// Partners call init from plain JavaScript too, so every field is checked at runtime.
export function validateInitOptions(options: unknown): options is InitOptions {
  if (typeof options !== "object" || options === null) return false;
  const { placementId, sessionToken, environment, refreshSessionToken, gigUiUrl, apiBaseUrl } = options as Record<
    string,
    unknown
  >;
  if (!isText(placementId) || !isText(sessionToken)) return false;
  if (environment !== "sandbox" && environment !== "live") return false;
  if (refreshSessionToken !== undefined && typeof refreshSessionToken !== "function") return false;
  if (gigUiUrl !== undefined && !(typeof gigUiUrl === "string" && isAllowedUrl(gigUiUrl))) return false;
  if (apiBaseUrl !== undefined && !(typeof apiBaseUrl === "string" && isAllowedUrl(apiBaseUrl))) return false;
  return true;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxTextLength;
}
