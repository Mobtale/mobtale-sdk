import type { EngagementSession, Gig } from "@mobtale/api-client";
import type { RejectReason } from "./reject-reason.js";

type Started = { engagement?: EngagementSession };

export type GigPlayerState =
  | ({ kind: "videoLoading"; gig: Gig } & Started)
  | ({ kind: "playing"; gig: Gig; progressPct: number } & Started)
  | ({ kind: "videoFailed"; gig: Gig } & Started)
  | ({ kind: "question"; gig: Gig } & Started)
  | { kind: "processing"; gig: Gig; engagement: EngagementSession; answerOptionId: string; idempotencyKey: string }
  | { kind: "completed"; gig: Gig; creditsEarned: number; balanceCredits: number }
  | { kind: "queued"; gig: Gig }
  | { kind: "rejected"; gig: Gig; reason: RejectReason };
