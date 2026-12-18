import {
  createEvent,
  createResponse,
  isUiToShellMethod,
  parseBridgeMessage,
  type ShellToUiEvent,
} from "@mobtale/bridge";
import type { BridgeHostOptions } from "../types/bridge-host-options.js";
import { ShellRequestError } from "./shell-request-error.js";

// The host page's end of the bridge. Only requests from this frame's window, at the
// Gig UI's origin, for an allowlisted method are handled; everything else is dropped.
export class BridgeHost {
  constructor(private readonly options: BridgeHostOptions) {}

  receive(event: { source: unknown; origin: string; data: unknown }): void {
    if (event.source !== this.options.frame.contentWindow || event.origin !== this.options.gigUiOrigin) return;
    const message = parseBridgeMessage(event.data);
    if (!message || message.type !== "request" || !isUiToShellMethod(message.name)) return;
    this.options
      .handle(message.name, message.payload)
      .then((payload) => this.post(createResponse(message, payload)))
      .catch((error: unknown) => {
        const code = error instanceof ShellRequestError ? error.code : "INTERNAL";
        const text = error instanceof ShellRequestError ? error.message : "the request failed";
        this.post(createResponse(message, {}, { code, message: text }));
      });
  }

  sendEvent(name: ShellToUiEvent, payload: Record<string, unknown>): void {
    this.post(createEvent(name, payload));
  }

  private post(message: unknown): void {
    try {
      this.options.post(message, this.options.gigUiOrigin);
    } catch {
      // The frame may already be gone; the UI times the request out on its own.
    }
  }
}
