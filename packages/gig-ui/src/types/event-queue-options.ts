import type { SdkEvent, SendOptions } from "@mobtale/api-client";
import type { GigUiSettings } from "./gig-ui-settings.js";
import type { TimerHandle } from "./timer-handle.js";

export type EventQueueOptions = {
  send: (events: SdkEvent[], options: SendOptions) => Promise<unknown>;
  settings: GigUiSettings;
  nowMs?: () => number;
  setTimer?: (run: () => void, delayMs: number) => TimerHandle;
  clearTimer?: (handle: TimerHandle) => void;
  newEventId?: () => string;
  initialSequence?: number;
};
