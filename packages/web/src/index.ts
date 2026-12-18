import { sharedSdk } from "./core/shared-sdk.js";
import type { GigZoneHandle } from "./types/gig-zone-handle.js";
import type { HostEventType } from "./types/host-event.js";
import type { HostListener } from "./types/host-listener.js";
import type { InitOptions } from "./types/init-options.js";
import type { InitResult } from "./types/init-result.js";

export { sdkVersion as version } from "./settings/sdk-version.js";
export type { Environment } from "./types/environment.js";
export type { GigZoneHandle } from "./types/gig-zone-handle.js";
export type { HostEvent, HostEventType } from "./types/host-event.js";
export type { HostListener } from "./types/host-listener.js";
export type { InitOptions } from "./types/init-options.js";
export type { InitErrorCode, InitResult } from "./types/init-result.js";

// Resolves with a result and never rejects. Safe to call again with a fresh token.
export function init(options: InitOptions): Promise<InitResult> {
  return sharedSdk().init(options);
}

// Puts the Gig Zone inside `container`. Before a successful init() it shows nothing.
export function showGigZone(container: Element): GigZoneHandle {
  return sharedSdk().showGigZone(container);
}

export function on<T extends HostEventType>(type: T, listener: HostListener<T>): () => void {
  return sharedSdk().on(type, listener);
}
