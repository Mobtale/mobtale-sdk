import type { SdkEvent } from "@mobtale/api-client";
import type { GigUiSettings } from "./gig-ui-settings.js";
import type { TimerHandle } from "./timer-handle.js";

export type EventQueueOptions = {
  send: (events: SdkEvent[]) => Promise<unknown>;
  // Sends while the page closes (a keepalive request). Without it, the queue flushes as usual.
  sendOnExit?: (events: SdkEvent[]) => Promise<unknown>;
  settings: GigUiSettings;
  nowMs?: () => number;
  setTimer?: (run: () => void, delayMs: number) => TimerHandle;
  clearTimer?: (handle: TimerHandle) => void;
  newEventId?: () => string;
  initialSequence?: number;
};
