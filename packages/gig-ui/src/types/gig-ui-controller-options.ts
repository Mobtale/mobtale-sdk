import type { MobtaleApiClient } from "@mobtale/api-client";
import type { EventInput } from "./event-input.js";
import type { GigUiSettings } from "./gig-ui-settings.js";
import type { ShellPort } from "./shell-port.js";
import type { TimerHandle } from "./timer-handle.js";

export type GigUiControllerOptions = {
  api: Pick<MobtaleApiClient, "requestGigs" | "startEngagement" | "completeEngagement">;
  shell: ShellPort;
  events: { enqueue(input: EventInput): unknown };
  settings: GigUiSettings;
  placementId: string;
  nowMs?: () => number;
  setTimer?: (run: () => void, delayMs: number) => TimerHandle;
  clearTimer?: (handle: TimerHandle) => void;
  newIdempotencyKey?: () => string;
};
