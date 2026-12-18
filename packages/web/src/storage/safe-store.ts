import type { KeyValueStore } from "../types/key-value-store.js";
import { memoryStore } from "./memory-store.js";

// Storage can throw (private mode, quota, blocked cookies); the loader then keeps
// values in memory for this page instead of failing.
export function safeStore(backing: KeyValueStore | undefined): KeyValueStore {
  const fallback = memoryStore();
  const primary = backing ?? fallback;
  return {
    get: (key) =>
      attempt(
        () => primary.get(key),
        () => fallback.get(key),
      ),
    set: (key, value) =>
      attempt(
        () => primary.set(key, value),
        () => fallback.set(key, value),
      ),
    remove: (key) =>
      attempt(
        () => primary.remove(key),
        () => fallback.remove(key),
      ),
  };
}

function attempt<T>(run: () => T, otherwise: () => T): T {
  try {
    return run();
  } catch {
    return otherwise();
  }
}
