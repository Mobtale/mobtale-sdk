import { safeStore } from "../storage/safe-store.js";
import type { DocumentLike } from "../types/document-like.js";
import type { KeyValueStore } from "../types/key-value-store.js";
import type { LoaderEnvironment } from "../types/loader-environment.js";
import { createGigFrame } from "./create-gig-frame.js";
import { newRandomId } from "./new-random-id.js";

export function createBrowserEnvironment(win: Window): LoaderEnvironment {
  const doc = win.document;
  return {
    origin: win.location.origin,
    store: safeStore(localStorageOf(win)),
    fetch: (input, init) => win.fetch(input, init),
    createFrame: (request) => createGigFrame(doc as unknown as DocumentLike, request),
    postToFrame: (frame, message, targetOrigin) =>
      (frame.contentWindow as Window | null | undefined)?.postMessage(message, targetOrigin),
    onMessage: (listener) => listen(win, "message", (event) => listener(event as MessageEvent)),
    onNetworkChange: (listener) => {
      const stopOnline = listen(win, "online", () => listener(true));
      const stopOffline = listen(win, "offline", () => listener(false));
      return () => {
        stopOnline();
        stopOffline();
      };
    },
    onVisibilityChange: (listener) => listen(doc, "visibilitychange", () => listener(doc.visibilityState !== "hidden")),
    isOnline: () => win.navigator.onLine !== false,
    isVisible: () => doc.visibilityState !== "hidden",
    vibrate: (durationMs) => {
      try {
        win.navigator.vibrate?.(durationMs);
      } catch {
        // Not every browser allows it; a haptic is only a nicety.
      }
    },
    nowMs: () => Date.now(),
    newId: () => newRandomId(win.crypto),
  };
}

function localStorageOf(win: Window): KeyValueStore | undefined {
  try {
    const storage = win.localStorage;
    return {
      get: (key) => storage.getItem(key),
      set: (key, value) => storage.setItem(key, value),
      remove: (key) => storage.removeItem(key),
    };
  } catch {
    return undefined;
  }
}

function listen(target: EventTarget, type: string, listener: (event: Event) => void): () => void {
  target.addEventListener(type, listener);
  return () => target.removeEventListener(type, listener);
}
