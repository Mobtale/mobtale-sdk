import type { CachedConfig } from "../types/cached-config.js";
import type { KeyValueStore } from "../types/key-value-store.js";
import { storageKeys } from "./storage-keys.js";

// The partner config, kept between page loads for as long as the server allows.
// It holds the partner's look and caps, never the session token or anything about the user.
export class ConfigCache {
  constructor(
    private readonly store: KeyValueStore,
    private readonly nowMs: () => number,
  ) {}

  read(scope: string): Record<string, unknown> | undefined {
    const cached = this.load();
    if (!cached || cached.scope !== scope || cached.expiresAtMs <= this.nowMs()) return undefined;
    return cached.config;
  }

  write(scope: string, config: Record<string, unknown>, maxAgeMs: number): void {
    if (maxAgeMs <= 0) {
      this.store.remove(storageKeys.partnerConfig);
      return;
    }
    const cached: CachedConfig = { scope, expiresAtMs: this.nowMs() + maxAgeMs, config };
    this.store.set(storageKeys.partnerConfig, JSON.stringify(cached));
  }

  private load(): CachedConfig | undefined {
    const raw = this.store.get(storageKeys.partnerConfig);
    if (!raw) return undefined;
    try {
      const parsed: unknown = JSON.parse(raw);
      return isCachedConfig(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  }
}

function isCachedConfig(value: unknown): value is CachedConfig {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.scope === "string" &&
    typeof entry.expiresAtMs === "number" &&
    typeof entry.config === "object" &&
    entry.config !== null &&
    !Array.isArray(entry.config)
  );
}
