import { expect, it } from "vitest";
import { readQueueRequest } from "./read-queue-request.js";

const request = { startToken: "stk_1", answerOptionId: "opt_yes", idempotencyKey: "key_1" };

it("keeps only the completion's own fields", () => {
  expect(readQueueRequest({ engagementId: "eng_1", request: { ...request, extra: "x" } }, 5)).toEqual({
    engagementId: "eng_1",
    request,
    queuedAtMs: 5,
  });
});

it("keeps the client's completion time when given", () => {
  const withTime = { ...request, clientCompletedAt: "2026-12-18T09:00:00Z" };
  expect(readQueueRequest({ engagementId: "eng_1", request: withTime }, 5)?.request).toEqual(withTime);
});

it.each([
  [{ request }],
  [{ engagementId: "", request }],
  [{ engagementId: "eng_1" }],
  [{ engagementId: "eng_1", request: [] }],
  [{ engagementId: "eng_1", request: { ...request, startToken: 1 } }],
  [{ engagementId: "eng_1", request: { ...request, idempotencyKey: "" } }],
  [{ engagementId: "eng_1", request: { ...request, idempotencyKey: "k".repeat(129) } }],
])("rejects %j", (payload) => {
  expect(readQueueRequest(payload, 5)).toBeUndefined();
});
