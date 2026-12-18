import type { ApiContext } from "../client/api-context.js";

export async function buildHeaders(context: ApiContext, requestId: string): Promise<Record<string, string>> {
  return {
    Authorization: `Bearer ${await context.getSessionToken()}`,
    "Content-Type": "application/json",
    "X-SDK-Version": context.sdkVersion,
    "X-Platform": context.platform,
    "X-Device-Id": context.deviceId,
    "X-Request-ID": requestId,
  };
}
