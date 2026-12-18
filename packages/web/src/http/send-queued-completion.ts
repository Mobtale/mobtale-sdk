import { shouldKeepQueued } from "../rules/should-keep-queued.js";
import type { QueuedCompletion } from "../types/queued-completion.js";
import type { SendQueuedCompletionOptions } from "../types/send-queued-completion-options.js";
import type { SendResult } from "../types/send-result.js";

export async function sendQueuedCompletion(
  entry: QueuedCompletion,
  options: SendQueuedCompletionOptions,
): Promise<SendResult> {
  const { session } = options;
  const url = `${session.apiBaseUrl}/v1/engagements/${encodeURIComponent(entry.engagementId)}/complete`;
  const controller = typeof AbortController === "function" ? new AbortController() : undefined;
  const timer = controller ? setTimeout(() => controller.abort(), options.timeoutMs) : undefined;
  try {
    const response = await options.fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.sessionToken}`,
        "Content-Type": "application/json",
        "X-SDK-Version": options.sdkVersion,
        "X-Platform": "web",
        "X-Device-Id": session.deviceId,
        "X-Request-ID": options.requestId,
      },
      body: JSON.stringify(entry.request),
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (response.ok) return "sent";
    return shouldKeepQueued(response.status) ? "retryLater" : "dropped";
  } catch {
    return "retryLater";
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
