import { ApiError, type SdkEvent, type SendOptions } from "@mobtale/api-client";
import type { EventInput } from "../types/event-input.js";
import type { EventQueueOptions } from "../types/event-queue-options.js";
import type { TimerHandle } from "../types/timer-handle.js";
import { batchesWithinBytes } from "./batches-within-bytes.js";
import { newEventId } from "./new-event-id.js";

// Sends analytics events in batches. It never throws: events that fail with a
// retryable error go back to the front and are resent with the same sequence
// numbers, which the server deduplicates; a batch the server refuses is dropped.
// A flush asked for with keepalive (the page is going away) starts every batch
// at once with keepalive, including one already on its way, since nothing after
// an await runs once the page unloads.
export class EventQueue {
  private pending: SdkEvent[] = [];
  private nextSequence: number;
  private timer: TimerHandle | undefined;
  private inFlight: Promise<void> | undefined;
  private sending: SdkEvent[] = [];
  private readonly nowMs: () => number;
  private readonly setTimer: (run: () => void, delayMs: number) => TimerHandle;
  private readonly clearTimer: (handle: TimerHandle) => void;
  private readonly newEventId: () => string;

  constructor(private readonly options: EventQueueOptions) {
    this.nowMs = options.nowMs ?? Date.now;
    this.setTimer = options.setTimer ?? ((run, delayMs) => setTimeout(run, delayMs));
    this.clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
    this.newEventId = options.newEventId ?? newEventId;
    // Starting from the clock keeps sequences rising across page reloads within one session.
    this.nextSequence = options.initialSequence ?? this.nowMs() * 1000;
  }

  get pendingCount(): number {
    return this.pending.length;
  }

  enqueue(input: EventInput): SdkEvent {
    const event: SdkEvent = {
      ...input,
      eventId: this.newEventId(),
      sequence: this.nextSequence++,
      occurredAt: new Date(this.nowMs()).toISOString(),
    };
    this.pending.push(event);
    this.dropOverflow();
    if (this.pending.length >= this.options.settings.flushAtEventCount) {
      void this.flush();
    } else {
      this.scheduleFlush();
    }
    return event;
  }

  flush(options: SendOptions = {}): Promise<void> {
    this.cancelTimer();
    if (options.keepalive) return this.sendBeforeLeaving();
    this.inFlight ??= this.sendPending().finally(() => {
      this.inFlight = undefined;
      if (this.pending.length > 0) this.scheduleFlush();
    });
    return this.inFlight;
  }

  stop(): void {
    this.cancelTimer();
  }

  private async sendPending(): Promise<void> {
    while (this.pending.length > 0) {
      const batch = this.pending.splice(0, this.options.settings.maxEventsPerRequest);
      this.sending = batch;
      try {
        await this.options.send(batch, { keepalive: false });
      } catch (error) {
        if (isWorthRetrying(error)) {
          this.pending.unshift(...batch);
          this.dropOverflow();
          return;
        }
      } finally {
        this.sending = [];
      }
    }
  }

  // Resent events keep their sequence numbers, which the server deduplicates.
  // Events stay queued until their send succeeds, in case the page lives on.
  private sendBeforeLeaving(): Promise<void> {
    const batches = batchesWithinBytes(
      [...this.sending, ...this.pending],
      this.options.settings.keepaliveMaxBytes,
      this.options.settings.maxEventsPerRequest,
    );
    const sends = batches.map((batch) =>
      this.options.send(batch, { keepalive: true }).then(
        () => this.forget(batch),
        (error: unknown) => {
          if (!isWorthRetrying(error)) this.forget(batch);
        },
      ),
    );
    return Promise.all(sends).then(() => {
      if (this.pending.length > 0) this.scheduleFlush();
    });
  }

  private forget(sent: SdkEvent[]): void {
    const ids = new Set(sent.map((event) => event.eventId));
    this.pending = this.pending.filter((event) => !ids.has(event.eventId));
  }

  private scheduleFlush(): void {
    if (this.timer !== undefined || this.inFlight) return;
    this.timer = this.setTimer(() => {
      this.timer = undefined;
      void this.flush();
    }, this.options.settings.flushIntervalMs);
  }

  private cancelTimer(): void {
    if (this.timer === undefined) return;
    this.clearTimer(this.timer);
    this.timer = undefined;
  }

  private dropOverflow(): void {
    const overflow = this.pending.length - this.options.settings.maxQueuedEvents;
    if (overflow > 0) this.pending.splice(0, overflow);
  }
}

function isWorthRetrying(error: unknown): boolean {
  return !(error instanceof ApiError) || error.retryable;
}
