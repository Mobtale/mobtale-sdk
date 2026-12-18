import type { GigPlayerState } from "../types/gig-player-state.js";
import type { GigZoneState } from "../types/gig-zone-state.js";
import { previewEngagement } from "./preview-engagement.js";
import { previewGig } from "./preview-gig.js";

export const previewZoneStates: GigZoneState[] = [
  { kind: "loading" },
  { kind: "populated", gigs: [previewGig] },
  { kind: "empty" },
  { kind: "dailyCapReached" },
  { kind: "paused" },
  { kind: "offline" },
  { kind: "error", code: "INTERNAL" },
];

export const previewPlayerStates: GigPlayerState[] = [
  { kind: "videoLoading", gig: previewGig },
  { kind: "playing", gig: previewGig, progressPct: 40 },
  { kind: "videoFailed", gig: previewGig },
  { kind: "question", gig: previewGig, engagement: previewEngagement },
  {
    kind: "processing",
    gig: previewGig,
    engagement: previewEngagement,
    answerOptionId: "opt_yes",
    idempotencyKey: "idem_preview",
  },
  { kind: "completed", gig: previewGig, creditsEarned: 5, balanceCredits: 45 },
  { kind: "queued", gig: previewGig },
  { kind: "rejected", gig: previewGig, reason: "fraud" },
  { kind: "rejected", gig: previewGig, reason: "expired" },
];
