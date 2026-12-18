import type { KeyValueStore } from "../types/key-value-store.js";
import type { LoaderSettings } from "../types/loader-settings.js";
import type { QueuedCompletion } from "../types/queued-completion.js";
import { storageKeys } from "./storage-keys.js";

// Completions the Gig UI could not send, kept until they go through or age out.
// One entry per engagement: the idempotency key is reused, never a second answer.
export class CompletionQueue {
  constructor(
    private readonly store: KeyValueStore,
    private readonly settings: LoaderSettings,
    private readonly nowMs: () => number,
  ) {}

  add(entry: QueuedCompletion): void {
    const others = this.list().filter((queued) => queued.engagementId !== entry.engagementId);
    const kept = [...others, entry].slice(-this.settings.completionQueueMaxEntries);
    this.save(kept);
  }

  remove(engagementId: string): void {
    this.save(this.list().filter((queued) => queued.engagementId !== engagementId));
  }

  list(): QueuedCompletion[] {
    const oldestMs = this.nowMs() - this.settings.completionQueueMaxAgeMs;
    return this.read().filter((entry) => entry.queuedAtMs >= oldestMs);
  }

  private read(): QueuedCompletion[] {
    const raw = this.store.get(storageKeys.completionQueue);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isQueuedCompletion) : [];
    } catch {
      return [];
    }
  }

  private save(entries: QueuedCompletion[]): void {
    if (entries.length === 0) this.store.remove(storageKeys.completionQueue);
    else this.store.set(storageKeys.completionQueue, JSON.stringify(entries));
  }
}

function isQueuedCompletion(value: unknown): value is QueuedCompletion {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.engagementId === "string" &&
    typeof entry.queuedAtMs === "number" &&
    typeof entry.request === "object" &&
    entry.request !== null
  );
}
