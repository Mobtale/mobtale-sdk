import { memoryStore } from "../storage/memory-store.js";
import type { FrameRequest } from "../types/frame-request.js";
import type { LoaderEnvironment } from "../types/loader-environment.js";

type Listener<T> = (value: T) => void;

export type FakeEnvironment = LoaderEnvironment & {
  frames: { request: FrameRequest; contentWindow: object; removed: boolean; heightPx?: number }[];
  posted: { message: unknown; targetOrigin: string }[];
  fetched: { url: string; init: RequestInit }[];
  responses: (number | "network-error" | { status: number; body: unknown })[];
  vibrations: number[];
  online: boolean;
  sendMessage(event: { source: unknown; origin: string; data: unknown }): void;
  goOnline(online: boolean): void;
  setVisible(visible: boolean): void;
  listenerCount(): number;
};

export function fakeEnvironment(): FakeEnvironment {
  const messageListeners = new Set<Listener<{ source: unknown; origin: string; data: unknown }>>();
  const networkListeners = new Set<Listener<boolean>>();
  const visibilityListeners = new Set<Listener<boolean>>();
  let ids = 0;
  const env: FakeEnvironment = {
    origin: "https://partner.example.com",
    store: memoryStore(),
    frames: [],
    posted: [],
    fetched: [],
    responses: [],
    vibrations: [],
    online: true,
    fetch: (async (url: string, init: RequestInit) => {
      env.fetched.push({ url, init });
      const next = env.responses.shift() ?? 200;
      if (next === "network-error") throw new TypeError("offline");
      if (typeof next === "object") return new Response(JSON.stringify(next.body), { status: next.status });
      return new Response("{}", { status: next });
    }) as unknown as typeof fetch,
    createFrame: (request) => {
      const frame: FakeEnvironment["frames"][number] = { request, contentWindow: {}, removed: false };
      env.frames.push(frame);
      return {
        contentWindow: frame.contentWindow,
        remove: () => void (frame.removed = true),
        setHeightPx: (heightPx) => void (frame.heightPx = heightPx),
      };
    },
    postToFrame: (_frame, message, targetOrigin) => void env.posted.push({ message, targetOrigin }),
    onMessage: (listener) => subscribe(messageListeners, listener),
    onNetworkChange: (listener) => subscribe(networkListeners, listener),
    onVisibilityChange: (listener) => subscribe(visibilityListeners, listener),
    isOnline: () => env.online,
    isVisible: () => true,
    vibrate: (durationMs) => void env.vibrations.push(durationMs),
    nowMs: () => 1_000_000,
    newId: () => `id${String(++ids).padStart(8, "0")}`,
    sendMessage: (event) => messageListeners.forEach((listener) => listener(event)),
    goOnline: (online) => {
      env.online = online;
      networkListeners.forEach((listener) => listener(online));
    },
    setVisible: (visible) => visibilityListeners.forEach((listener) => listener(visible)),
    listenerCount: () => messageListeners.size + visibilityListeners.size,
  };
  return env;
}

function subscribe<T>(listeners: Set<Listener<T>>, listener: Listener<T>): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
