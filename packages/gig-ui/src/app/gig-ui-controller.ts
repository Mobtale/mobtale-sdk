import {
  newIdempotencyKey,
  type ApiError,
  type EngagementSession,
  type Gig,
  type MobtaleApiClient,
} from "@mobtale/api-client";
import { crossedProgressMilestones } from "../rules/crossed-progress-milestones.js";
import { isBackLocked } from "../rules/is-back-locked.js";
import { isImpressionDue } from "../rules/is-impression-due.js";
import { shouldQueueCompletion } from "../rules/should-queue-completion.js";
import { initialGigPlayerState } from "../state/initial-gig-player-state.js";
import { nextGigPlayerState } from "../state/next-gig-player-state.js";
import { nextGigZoneState } from "../state/next-gig-zone-state.js";
import type { EventInput } from "../types/event-input.js";
import type { GigPlayerEvent } from "../types/gig-player-event.js";
import type { GigPlayerState } from "../types/gig-player-state.js";
import type { GigUiControllerOptions } from "../types/gig-ui-controller-options.js";
import type { GigUiViewState } from "../types/gig-ui-view-state.js";
import type { GigZoneEvent } from "../types/gig-zone-event.js";
import type { TimerHandle } from "../types/timer-handle.js";
import { toApiError } from "./to-api-error.js";

type Impression = { visibleSinceMs: number; timer: TimerHandle };

const beforeAnswer: ReadonlySet<GigPlayerState["kind"]> = new Set([
  "videoLoading",
  "playing",
  "videoFailed",
  "question",
]);

// Everything the hosted UI does between the screens, the API, the event queue and
// the shell. The screens only render getState() and call these methods.
export class GigUiController {
  private state: GigUiViewState = { zone: { kind: "loading" } };
  private readonly listeners = new Set<(state: GigUiViewState) => void>();
  private readonly impressions = new Map<string, Impression>();
  private readonly impressed = new Set<string>();
  private loadSequence = 0;
  private playSequence = 0;
  private reloadWhenPlayerCloses = false;
  private isOnline = true;
  private isForeground = true;
  private backLocked = false;
  private disposed = false;
  private readonly nowMs: () => number;
  private readonly setTimer: (run: () => void, delayMs: number) => TimerHandle;
  private readonly clearTimer: (handle: TimerHandle) => void;
  private readonly newIdempotencyKey: () => string;

  constructor(private readonly options: GigUiControllerOptions) {
    this.nowMs = options.nowMs ?? Date.now;
    this.setTimer = options.setTimer ?? ((run, delayMs) => setTimeout(run, delayMs));
    this.clearTimer = options.clearTimer ?? ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
    this.newIdempotencyKey = options.newIdempotencyKey ?? newIdempotencyKey;
  }

  getState(): GigUiViewState {
    return this.state;
  }

  subscribe(listener: (state: GigUiViewState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  open(): Promise<void> {
    this.track({ name: "gig_zone_opened", properties: { placementId: this.options.placementId } });
    return this.loadZone();
  }

  async loadZone(): Promise<void> {
    const sequence = ++this.loadSequence;
    this.clearImpressions();
    this.updateZone({ type: "load" });
    try {
      const response = await this.options.api.requestGigs({
        placementId: this.options.placementId,
        maxGigs: this.options.settings.maxGigsPerRequest,
      });
      if (sequence === this.loadSequence) this.updateZone({ type: "loaded", response });
    } catch (error) {
      if (sequence !== this.loadSequence) return;
      const apiError = toApiError(error);
      this.trackError("ad_request", apiError);
      this.updateZone({ type: "failed", error: apiError });
    }
  }

  setOnline(online: boolean): void {
    if (online === this.isOnline) return;
    this.isOnline = online;
    if (!online) {
      this.updateZone({ type: "wentOffline" });
    } else if (this.state.zone.kind === "offline" && !this.state.player) {
      void this.loadZone();
    }
  }

  setForeground(foreground: boolean): void {
    this.isForeground = foreground;
    // Time in the background never counts towards an impression.
    if (!foreground) this.clearImpressions();
  }

  setGigVisible(deliveryId: string, visible: boolean): void {
    const current = this.impressions.get(deliveryId);
    if (!visible || !this.isForeground || this.state.player) {
      if (current) this.cancelImpression(deliveryId, current);
      return;
    }
    if (current || this.impressed.has(deliveryId) || !this.isShown(deliveryId)) return;
    this.scheduleImpression(deliveryId, this.nowMs(), this.options.settings.impressionVisibleMs);
  }

  async play(gig: Gig): Promise<void> {
    if (this.state.player || !this.isShown(gig.deliveryId)) return;
    const sequence = ++this.playSequence;
    this.clearImpressions();
    this.state = {
      zone: nextGigZoneState(this.state.zone, { type: "gigConsumed", deliveryId: gig.deliveryId }),
      player: initialGigPlayerState(gig),
    };
    this.reloadWhenPlayerCloses = this.state.zone.kind !== "populated";
    this.publish();
    this.track({ name: "gig_opened", deliveryId: gig.deliveryId });
    try {
      const engagement = await this.options.api.startEngagement(gig.deliveryId);
      if (sequence !== this.playSequence) return;
      this.updatePlayer({ type: "engagementStarted", engagement });
      this.track({ name: "gig_started", deliveryId: gig.deliveryId, engagementId: engagement.engagementId });
    } catch (error) {
      if (sequence !== this.playSequence) return;
      const apiError = toApiError(error);
      this.trackError("start_engagement", apiError, gig.deliveryId);
      this.updatePlayer({ type: "startFailed", error: apiError });
    }
  }

  videoReady(): void {
    this.updatePlayer({ type: "videoReady" });
  }

  videoProgress(progressPct: number): void {
    const before = this.state.player;
    if (before?.kind !== "playing") return;
    this.updatePlayer({ type: "videoProgress", progressPct });
    const after = this.state.player;
    if (after?.kind !== "playing") return;
    const crossed = crossedProgressMilestones(
      before.progressPct,
      after.progressPct,
      this.options.settings.progressMilestonesPct,
    );
    for (const milestone of crossed) {
      this.track({ ...this.playerRefs(after), name: "gig_progress", properties: { progressPct: milestone } });
    }
  }

  videoEnded(): void {
    this.updatePlayer({ type: "videoEnded" });
  }

  videoFailed(): void {
    const player = this.state.player;
    if (player?.kind !== "videoLoading" && player?.kind !== "playing") return;
    this.track({
      ...this.playerRefs(player),
      name: "error_occurred",
      properties: { stage: "video", errorCode: "VIDEO_FAILED" },
    });
    this.updatePlayer({ type: "videoFailed" });
  }

  async answer(answerOptionId: string): Promise<void> {
    const idempotencyKey = this.newIdempotencyKey();
    this.updatePlayer({ type: "answerSelected", answerOptionId, idempotencyKey });
    const player = this.state.player;
    // A second tap finds the player already processing someone else's key and sends nothing.
    if (player?.kind !== "processing" || player.idempotencyKey !== idempotencyKey) return;
    const sequence = this.playSequence;
    const { engagement, gig } = player;
    const request = {
      startToken: engagement.startToken,
      answerOptionId,
      idempotencyKey,
      clientCompletedAt: new Date(this.nowMs()).toISOString(),
    };
    try {
      const completion = await this.options.api.completeEngagement(engagement.engagementId, request);
      if (sequence !== this.playSequence) return;
      this.updatePlayer({ type: "completionVerified", completion });
      this.track({
        name: "gig_completed",
        deliveryId: gig.deliveryId,
        engagementId: engagement.engagementId,
        properties: { creditsEarned: completion.creditsEarned },
      });
      this.tellShell("haptic", { kind: "success" });
    } catch (error) {
      const apiError = toApiError(error);
      if (sequence !== this.playSequence) return;
      if (shouldQueueCompletion(apiError)) {
        await this.handOffCompletion(engagement, request, apiError);
        return;
      }
      this.trackError("complete_engagement", apiError, gig.deliveryId, engagement.engagementId);
      this.updatePlayer({ type: "completionFailed", error: apiError });
    }
  }

  closePlayer(): void {
    const player = this.state.player;
    if (!player) return;
    if (beforeAnswer.has(player.kind)) {
      this.track({ ...this.playerRefs(player), name: "gig_abandoned" });
    }
    this.playSequence++;
    this.state = { zone: this.state.zone };
    this.publish();
    if (this.reloadWhenPlayerCloses) {
      this.reloadWhenPlayerCloses = false;
      void this.loadZone();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.clearImpressions();
    this.listeners.clear();
  }

  private async handOffCompletion(
    engagement: EngagementSession,
    request: Parameters<MobtaleApiClient["completeEngagement"]>[1],
    apiError: ApiError,
  ): Promise<void> {
    const sequence = this.playSequence;
    try {
      await this.options.shell.request("queueCompletion", { engagementId: engagement.engagementId, request });
      if (sequence === this.playSequence) this.updatePlayer({ type: "completionQueued" });
    } catch {
      if (sequence === this.playSequence) this.updatePlayer({ type: "completionFailed", error: apiError });
    }
  }

  private scheduleImpression(deliveryId: string, visibleSinceMs: number, delayMs: number): void {
    const timer = this.setTimer(() => this.fireImpression(deliveryId), delayMs);
    this.impressions.set(deliveryId, { visibleSinceMs, timer });
  }

  private fireImpression(deliveryId: string): void {
    const impression = this.impressions.get(deliveryId);
    if (!impression) return;
    this.impressions.delete(deliveryId);
    const { impressionVisibleMs } = this.options.settings;
    const nowMs = this.nowMs();
    if (!isImpressionDue(impression.visibleSinceMs, nowMs, impressionVisibleMs)) {
      this.scheduleImpression(
        deliveryId,
        impression.visibleSinceMs,
        impression.visibleSinceMs + impressionVisibleMs - nowMs,
      );
      return;
    }
    if (!this.isShown(deliveryId) || this.state.player) return;
    this.impressed.add(deliveryId);
    this.track({ name: "gig_impression", deliveryId });
  }

  private cancelImpression(deliveryId: string, impression: Impression): void {
    this.clearTimer(impression.timer);
    this.impressions.delete(deliveryId);
  }

  private clearImpressions(): void {
    for (const [deliveryId, impression] of [...this.impressions]) this.cancelImpression(deliveryId, impression);
  }

  private isShown(deliveryId: string): boolean {
    const zone = this.state.zone;
    return zone.kind === "populated" && zone.gigs.some((gig) => gig.deliveryId === deliveryId);
  }

  private playerRefs(player: GigPlayerState): Pick<EventInput, "deliveryId" | "engagementId"> {
    const engagementId = "engagement" in player ? player.engagement?.engagementId : undefined;
    return engagementId ? { deliveryId: player.gig.deliveryId, engagementId } : { deliveryId: player.gig.deliveryId };
  }

  private updateZone(event: GigZoneEvent): void {
    this.state = { ...this.state, zone: nextGigZoneState(this.state.zone, event) };
    this.publish();
  }

  private updatePlayer(event: GigPlayerEvent): void {
    const player = this.state.player;
    if (!player) return;
    const next = nextGigPlayerState(player, event);
    if (next === player) return;
    this.state = { ...this.state, player: next };
    this.publish();
  }

  private publish(): void {
    if (this.disposed) return;
    const locked = this.state.player ? isBackLocked(this.state.player) : false;
    if (locked !== this.backLocked) {
      this.backLocked = locked;
      this.tellShell("setBackLocked", { locked });
    }
    for (const listener of this.listeners) listener(this.state);
  }

  private track(input: EventInput): void {
    if (this.disposed) return;
    this.options.events.enqueue(input);
    const payload = Object.entries(input).filter(([, value]) => value !== undefined);
    this.tellShell("emitEvent", Object.fromEntries(payload));
  }

  private trackError(stage: string, error: ApiError, deliveryId?: string, engagementId?: string): void {
    this.track({
      name: "error_occurred",
      ...(deliveryId === undefined ? {} : { deliveryId }),
      ...(engagementId === undefined ? {} : { engagementId }),
      properties: { stage, errorCode: error.code },
    });
  }

  private tellShell(name: "emitEvent" | "haptic" | "setBackLocked", payload: Record<string, unknown>): void {
    // These are hints for the host app; the UI works the same if the shell ignores them.
    this.options.shell.request(name, payload).catch(() => {});
  }
}
