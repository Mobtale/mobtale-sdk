import type { ApiError, EngagementCompletion, EngagementSession } from "@mobtale/api-client";

export type GigPlayerEvent =
  | { type: "engagementStarted"; engagement: EngagementSession }
  | { type: "startFailed"; error: ApiError }
  | { type: "videoReady" }
  | { type: "videoProgress"; progressPct: number }
  | { type: "videoFailed" }
  | { type: "videoEnded" }
  | { type: "answerSelected"; answerOptionId: string; idempotencyKey: string }
  | { type: "completionVerified"; completion: EngagementCompletion }
  | { type: "completionQueued" }
  | { type: "completionFailed"; error: ApiError };
