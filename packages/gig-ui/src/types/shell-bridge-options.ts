import type { BridgeMessage } from "@mobtale/bridge";
import type { TimerHandle } from "./timer-handle.js";

export type ShellBridgeOptions = {
  post: (message: BridgeMessage) => void;
  timeoutMs: number;
  setTimer?: (run: () => void, delayMs: number) => TimerHandle;
  clearTimer?: (handle: TimerHandle) => void;
};
