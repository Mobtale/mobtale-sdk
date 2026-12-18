import {
  createRequest,
  isShellToUiEvent,
  parseBridgeMessage,
  type ShellToUiEvent,
  type UiToShellMethod,
} from "@mobtale/bridge";
import type { ShellBridgeOptions } from "../types/shell-bridge-options.js";
import type { ShellPort } from "../types/shell-port.js";
import type { TimerHandle } from "../types/timer-handle.js";
import { ShellBridgeError } from "./shell-bridge-error.js";

type Pending = {
  resolve: (payload: Record<string, unknown>) => void;
  reject: (error: ShellBridgeError) => void;
  timer: TimerHandle;
};

// The UI's end of the bridge. Only responses to requests it sent and allowlisted
// shell events are acted on; anything else is dropped.
export class ShellBridge implements ShellPort {
  private readonly pending = new Map<string, Pending>();
  private readonly listeners = new Map<ShellToUiEvent, Set<(payload: Record<string, unknown>) => void>>();
  private readonly setTimer: NonNullable<ShellBridgeOptions["setTimer"]>;
  private readonly clearTimer: NonNullable<ShellBridgeOptions["clearTimer"]>;

  constructor(private readonly options: ShellBridgeOptions) {
    this.setTimer = options.setTimer ?? ((run, delayMs) => setTimeout(run, delayMs));
    this.clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
  }

  request(
    name: UiToShellMethod,
    payload: Record<string, unknown> = {},
    timeoutMs = this.options.timeoutMs,
  ): Promise<Record<string, unknown>> {
    const message = createRequest(name, payload);
    return new Promise((resolve, reject) => {
      const timer = this.setTimer(() => {
        this.pending.delete(message.id);
        reject(new ShellBridgeError("TIMEOUT", `${name} had no answer`));
      }, timeoutMs);
      this.pending.set(message.id, { resolve, reject, timer });
      try {
        this.options.post(message);
      } catch {
        this.settle(message.id);
        reject(new ShellBridgeError("POST_FAILED", `${name} could not be sent`));
      }
    });
  }

  receive(raw: unknown): void {
    const message = parseBridgeMessage(raw);
    if (!message) return;
    if (message.type === "response") {
      const pending = this.settle(message.id);
      if (!pending) return;
      if (message.error) pending.reject(new ShellBridgeError(message.error.code, message.error.message));
      else pending.resolve(message.payload);
      return;
    }
    if (message.type === "event" && isShellToUiEvent(message.name)) {
      for (const listener of this.listeners.get(message.name) ?? []) listener(message.payload);
    }
  }

  on(name: ShellToUiEvent, listener: (payload: Record<string, unknown>) => void): () => void {
    const listeners = this.listeners.get(name) ?? new Set();
    listeners.add(listener);
    this.listeners.set(name, listeners);
    return () => listeners.delete(listener);
  }

  dispose(): void {
    for (const id of [...this.pending.keys()]) {
      this.settle(id)?.reject(new ShellBridgeError("DISPOSED", "the bridge was closed"));
    }
    this.listeners.clear();
  }

  private settle(id: string): Pending | undefined {
    const pending = this.pending.get(id);
    if (!pending) return undefined;
    this.clearTimer(pending.timer);
    this.pending.delete(id);
    return pending;
  }
}
