import type { FrameLike } from "./frame-like.js";
import type { FrameRequest } from "./frame-request.js";
import type { KeyValueStore } from "./key-value-store.js";

// Everything the loader needs from the browser, so it can be tested without one.
export type LoaderEnvironment = {
  origin: string;
  store: KeyValueStore;
  fetch: typeof fetch;
  createFrame(request: FrameRequest): FrameLike;
  postToFrame(frame: FrameLike, message: unknown, targetOrigin: string): void;
  onMessage(listener: (event: { source: unknown; origin: string; data: unknown }) => void): () => void;
  onNetworkChange(listener: (online: boolean) => void): () => void;
  onVisibilityChange(listener: (visible: boolean) => void): () => void;
  isOnline(): boolean;
  isVisible(): boolean;
  vibrate(durationMs: number): void;
  nowMs(): number;
  newId(): string;
};
