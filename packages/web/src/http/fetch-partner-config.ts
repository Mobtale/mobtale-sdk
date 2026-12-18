import type { FetchPartnerConfigOptions } from "../types/fetch-partner-config-options.js";

// Reads the partner config for the Gig UI. Any failure gives undefined, and the
// Gig UI then reads it itself, where an expired session can be renewed.
export async function fetchPartnerConfig(
  options: FetchPartnerConfigOptions,
): Promise<Record<string, unknown> | undefined> {
  const { session } = options;
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), options.timeoutMs) : undefined;
  try {
    const response = await options.fetch(`${session.apiBaseUrl}/v1/partner/config`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${session.sessionToken}`,
        "X-SDK-Version": options.sdkVersion,
        "X-Platform": "web",
        "X-Device-Id": session.deviceId,
        "X-Request-ID": options.requestId,
      },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!response.ok) return undefined;
    const body: unknown = await response.json();
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
