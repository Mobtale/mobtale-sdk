import type { ApiBaseUrls } from "../types/api-base-urls.js";
import { defaultApiBaseUrls } from "./default-api-base-urls.js";

export function resolveApiBaseUrls(overrides: {
  sandbox?: string | undefined;
  live?: string | undefined;
}): ApiBaseUrls {
  return {
    sandbox: safeBaseUrl(overrides.sandbox) ?? defaultApiBaseUrls.sandbox,
    live: safeBaseUrl(overrides.live) ?? defaultApiBaseUrls.live,
  };
}

function safeBaseUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const isAllowed = url.protocol === "https:" || (url.protocol === "http:" && isLocal);
    return isAllowed && !url.search && !url.hash && !url.username ? value.replace(/\/+$/, "") : undefined;
  } catch {
    return undefined;
  }
}
