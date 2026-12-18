import type { QueuedCompletion } from "../types/queued-completion.js";

const idempotencyKeyMaxLength = 128;

// queueCompletion comes from the Gig UI frame: only a well-formed completion is stored.
export function readQueueRequest(payload: Record<string, unknown>, nowMs: number): QueuedCompletion | undefined {
  const { engagementId, request } = payload;
  if (typeof engagementId !== "string" || engagementId.length === 0 || engagementId.length > 128) return undefined;
  if (typeof request !== "object" || request === null || Array.isArray(request)) return undefined;
  const { startToken, answerOptionId, idempotencyKey, clientCompletedAt } = request as Record<string, unknown>;
  if (typeof startToken !== "string" || typeof answerOptionId !== "string") return undefined;
  if (typeof idempotencyKey !== "string" || idempotencyKey.length === 0) return undefined;
  if (idempotencyKey.length > idempotencyKeyMaxLength) return undefined;
  const completedAt = typeof clientCompletedAt === "string" ? { clientCompletedAt } : {};
  return {
    engagementId,
    request: { startToken, answerOptionId, idempotencyKey, ...completedAt },
    queuedAtMs: nowMs,
  };
}
