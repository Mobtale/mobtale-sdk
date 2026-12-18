import { rejectReasonForError } from "../rules/reject-reason-for-error.js";
import type { GigPlayerEvent } from "../types/gig-player-event.js";
import type { GigPlayerState } from "../types/gig-player-state.js";

// Events that do not fit the current state are ignored, so late or repeated
// callbacks from the video element or the network never move the player backwards.
export function nextGigPlayerState(state: GigPlayerState, event: GigPlayerEvent): GigPlayerState {
  switch (event.type) {
    case "engagementStarted":
      return isBeforeAnswer(state) ? { ...state, engagement: event.engagement } : state;
    case "startFailed":
      return isBeforeAnswer(state)
        ? { kind: "rejected", gig: state.gig, reason: rejectReasonForError(event.error) }
        : state;
    case "videoReady":
      return state.kind === "videoLoading" ? { ...state, kind: "playing", progressPct: 0 } : state;
    case "videoProgress":
      return state.kind === "playing" && event.progressPct > state.progressPct
        ? { ...state, progressPct: Math.min(event.progressPct, 100) }
        : state;
    case "videoFailed":
      return state.kind === "videoLoading" || state.kind === "playing" ? withKind(state, "videoFailed") : state;
    case "videoEnded":
      return state.kind === "playing" ? withKind(state, "question") : state;
    case "answerSelected": {
      if (state.kind !== "question" && state.kind !== "videoFailed") return state;
      if (!state.engagement) return state;
      const isOption = state.gig.poll.options.some((option) => option.optionId === event.answerOptionId);
      if (!isOption) return state;
      return {
        kind: "processing",
        gig: state.gig,
        engagement: state.engagement,
        answerOptionId: event.answerOptionId,
        idempotencyKey: event.idempotencyKey,
      };
    }
    case "completionVerified":
      return state.kind === "processing"
        ? {
            kind: "completed",
            gig: state.gig,
            creditsEarned: event.completion.creditsEarned,
            balanceCredits: event.completion.balanceCredits,
          }
        : state;
    case "completionQueued":
      return state.kind === "processing" ? { kind: "queued", gig: state.gig } : state;
    case "completionFailed":
      return state.kind === "processing"
        ? { kind: "rejected", gig: state.gig, reason: rejectReasonForError(event.error) }
        : state;
  }
}

type BeforeAnswer = Extract<GigPlayerState, { kind: "videoLoading" | "playing" | "videoFailed" | "question" }>;

function isBeforeAnswer(state: GigPlayerState): state is BeforeAnswer {
  return (
    state.kind === "videoLoading" ||
    state.kind === "playing" ||
    state.kind === "videoFailed" ||
    state.kind === "question"
  );
}

function withKind(state: BeforeAnswer, kind: "videoFailed" | "question"): GigPlayerState {
  return state.engagement ? { kind, gig: state.gig, engagement: state.engagement } : { kind, gig: state.gig };
}
