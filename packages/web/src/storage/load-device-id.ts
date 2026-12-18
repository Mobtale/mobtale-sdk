import type { KeyValueStore } from "../types/key-value-store.js";
import { storageKeys } from "./storage-keys.js";

// A random id for this browser, kept across visits; never derived from the user.
export function loadDeviceId(store: KeyValueStore, newId: () => string): string {
  const existing = store.get(storageKeys.deviceId);
  if (existing && /^dev_[A-Za-z0-9]{8,64}$/.test(existing)) return existing;
  const created = `dev_${newId()}`;
  store.set(storageKeys.deviceId, created);
  return created;
}
