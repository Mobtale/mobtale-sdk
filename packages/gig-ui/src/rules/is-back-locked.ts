import type { GigPlayerState } from "../types/gig-player-state.js";

const lockedKinds: ReadonlySet<GigPlayerState["kind"]> = new Set(["playing", "videoFailed", "question", "processing"]);

export function isBackLocked(state: GigPlayerState): boolean {
  return lockedKinds.has(state.kind);
}
