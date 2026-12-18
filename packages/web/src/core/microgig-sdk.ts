import type { UiToShellMethod } from "@mobtale/bridge";
import { BridgeHost } from "../host/bridge-host.js";
import { ShellRequestError } from "../host/shell-request-error.js";
import { fetchPartnerConfig } from "../http/fetch-partner-config.js";
import { sendQueuedCompletion } from "../http/send-queued-completion.js";
import { configMaxAgeMs } from "../rules/config-max-age-ms.js";
import { frameHeightPx } from "../rules/frame-height-px.js";
import { frameSrc } from "../rules/frame-src.js";
import { readQueueRequest } from "../rules/read-queue-request.js";
import { readSdkEvent } from "../rules/read-sdk-event.js";
import { validateInitOptions } from "../rules/validate-init-options.js";
import { defaultApiBaseUrls, defaultGigUiUrls } from "../settings/default-hosts.js";
import { CompletionQueue } from "../storage/completion-queue.js";
import { ConfigCache } from "../storage/config-cache.js";
import { loadDeviceId } from "../storage/load-device-id.js";
import type { FrameLike } from "../types/frame-like.js";
import type { GigZoneHandle } from "../types/gig-zone-handle.js";
import type { HostEvent, HostEventType } from "../types/host-event.js";
import type { HostListener } from "../types/host-listener.js";
import type { InitResult } from "../types/init-result.js";
import type { LoaderEnvironment } from "../types/loader-environment.js";
import type { MicrogigSdkOptions } from "../types/microgig-sdk-options.js";
import type { Session } from "../types/session.js";

type Zone = { host: BridgeHost; destroy: () => void };

const hiddenZone: GigZoneHandle = { isShown: false, destroy: () => {} };

// What partners call. Nothing here throws into the host page: init resolves with a
// result, showGigZone returns a handle, and listener errors are contained.
export class MicrogigSdk {
  private session: Session | undefined;
  private queue: CompletionQueue | undefined;
  private configCache: ConfigCache | undefined;
  private readingConfig: { scope: string; config: Promise<Record<string, unknown> | undefined> } | undefined;
  private readonly zones = new Set<Zone>();
  private readonly listeners = new Map<HostEventType, Set<(event: HostEvent) => void>>();
  private stopWatchingNetwork: (() => void) | undefined;
  private flushing: Promise<void> | undefined;
  private backLocked = false;

  constructor(private readonly options: MicrogigSdkOptions) {}

  async init(options: unknown): Promise<InitResult> {
    const environment = this.options.environment;
    if (!environment) return { ok: false, code: "NOT_IN_BROWSER" };
    if (!validateInitOptions(options)) return { ok: false, code: "INVALID_OPTIONS" };
    try {
      this.session = {
        sessionToken: options.sessionToken,
        deviceId: this.session?.deviceId ?? loadDeviceId(environment.store, environment.newId),
        environment: options.environment,
        placementId: options.placementId,
        apiBaseUrl: (options.apiBaseUrl ?? defaultApiBaseUrls[options.environment]).replace(/\/+$/, ""),
        gigUiUrl: options.gigUiUrl ?? defaultGigUiUrls[options.environment],
        ...(options.refreshSessionToken ? { refreshSessionToken: options.refreshSessionToken } : {}),
      };
      this.queue ??= new CompletionQueue(environment.store, this.options.settings, environment.nowMs);
      this.configCache ??= new ConfigCache(environment.store, () => environment.nowMs());
      this.stopWatchingNetwork ??= environment.onNetworkChange((online) => this.networkChanged(online));
      void this.flushQueue();
      return { ok: true };
    } catch {
      return { ok: false, code: "NOT_IN_BROWSER" };
    }
  }

  showGigZone(container: unknown): GigZoneHandle {
    const environment = this.options.environment;
    const session = this.session;
    if (!environment || !session) return hiddenZone;
    try {
      return this.mountZone(environment, session, container);
    } catch {
      return hiddenZone;
    }
  }

  on<T extends HostEventType>(type: T, listener: HostListener<T>): () => void {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener as (event: HostEvent) => void);
    this.listeners.set(type, listeners);
    return () => listeners.delete(listener as (event: HostEvent) => void);
  }

  flushQueue(): Promise<void> {
    this.flushing ??= this.sendQueued().finally(() => (this.flushing = undefined));
    return this.flushing;
  }

  private mountZone(environment: LoaderEnvironment, session: Session, container: unknown): GigZoneHandle {
    const frame = environment.createFrame({
      container,
      src: frameSrc(session.gigUiUrl, environment.origin),
      title: "Offers",
      minHeightPx: this.options.settings.frameMinHeightPx,
      ...(session.environment === "sandbox" ? { watermark: "Sandbox" } : {}),
    });
    const host = new BridgeHost({
      frame,
      gigUiOrigin: new URL(session.gigUiUrl).origin,
      post: (message, targetOrigin) => environment.postToFrame(frame, message, targetOrigin),
      handle: (name, payload) => this.handle(name, payload, frame),
    });
    const stopMessages = environment.onMessage((event) => host.receive(event));
    const stopVisibility = environment.onVisibilityChange((visible) =>
      host.sendEvent("lifecycle", { state: visible ? "foreground" : "background" }),
    );
    let destroyed = false;
    const zone: Zone = {
      host,
      destroy: () => {
        if (destroyed) return;
        destroyed = true;
        stopMessages();
        stopVisibility();
        frame.remove();
        this.zones.delete(zone);
        if (this.zones.size === 0) this.setBackLocked(false);
      },
    };
    this.zones.add(zone);
    return { isShown: true, destroy: zone.destroy };
  }

  private async handle(
    name: UiToShellMethod,
    payload: Record<string, unknown>,
    frame: FrameLike,
  ): Promise<Record<string, unknown>> {
    const environment = this.options.environment;
    const session = this.session;
    if (!environment || !session) throw new ShellRequestError("NOT_READY", "init has not succeeded");
    switch (name) {
      case "getSession":
        return {
          sessionToken: session.sessionToken,
          deviceId: session.deviceId,
          platform: "web",
          environment: session.environment,
          placementId: session.placementId,
        };
      case "refreshSession":
        return { sessionToken: await this.refreshSession(session) };
      case "emitEvent": {
        const event = readSdkEvent(payload);
        if (event) this.emit(event);
        return {};
      }
      case "queueCompletion": {
        const entry = readQueueRequest(payload, environment.nowMs());
        if (!entry) throw new ShellRequestError("INVALID_REQUEST", "not a completion");
        this.queue?.add(entry);
        return {};
      }
      case "haptic":
        environment.vibrate(this.options.settings.hapticDurationMs);
        return {};
      case "setBackLocked":
        this.setBackLocked(payload.locked === true);
        return {};
      case "openRedemption":
        this.emit({ type: "redemptionRequested" });
        return {};
      case "close":
        this.emit({ type: "closeRequested" });
        return {};
      case "getConfig": {
        const config = await this.partnerConfig(environment, session);
        if (!config) throw new ShellRequestError("UNAVAILABLE", "no partner config");
        return { config };
      }
      case "setFrameHeight": {
        const heightPx = frameHeightPx(payload, this.options.settings);
        if (heightPx === undefined) throw new ShellRequestError("INVALID_REQUEST", "not a height");
        frame.setHeightPx(heightPx);
        return {};
      }
    }
  }

  // Zones shown together share one read, and later page loads use the cached copy.
  private partnerConfig(
    environment: LoaderEnvironment,
    session: Session,
  ): Promise<Record<string, unknown> | undefined> {
    const scope = `${session.environment} ${session.apiBaseUrl}`;
    const cached = this.configCache?.read(scope);
    if (cached) return Promise.resolve(cached);
    if (this.readingConfig?.scope === scope) return this.readingConfig.config;
    const config = fetchPartnerConfig({
      fetch: environment.fetch,
      session,
      sdkVersion: this.options.sdkVersion,
      requestId: `req_${environment.newId()}`,
      timeoutMs: this.options.settings.requestTimeoutMs,
    })
      .then((fetched) => {
        if (fetched)
          this.configCache?.write(scope, fetched, configMaxAgeMs(fetched, this.options.settings.configCacheMaxAgeMs));
        return fetched;
      })
      .finally(() => {
        if (this.readingConfig?.config === config) this.readingConfig = undefined;
      });
    this.readingConfig = { scope, config };
    return config;
  }

  private async refreshSession(session: Session): Promise<string> {
    if (!session.refreshSessionToken) throw new ShellRequestError("NOT_SUPPORTED", "no refreshSessionToken given");
    const token = await session.refreshSessionToken().catch(() => undefined);
    if (typeof token !== "string" || token.length === 0 || this.session !== session) {
      throw new ShellRequestError("REFRESH_FAILED", "no fresh session token");
    }
    session.sessionToken = token;
    return token;
  }

  private networkChanged(online: boolean): void {
    for (const zone of this.zones) zone.host.sendEvent("networkChanged", { online });
    if (online) void this.flushQueue();
  }

  private async sendQueued(): Promise<void> {
    const environment = this.options.environment;
    if (!environment || !this.session || !this.queue || !environment.isOnline()) return;
    for (const entry of this.queue.list()) {
      const result = await sendQueuedCompletion(entry, {
        fetch: environment.fetch,
        session: this.session,
        sdkVersion: this.options.sdkVersion,
        requestId: `req_${environment.newId()}`,
        timeoutMs: this.options.settings.requestTimeoutMs,
      });
      if (result === "retryLater") return;
      this.queue.remove(entry.engagementId);
      if (result === "sent")
        this.emit({ type: "sdkEvent", name: "queued_completion_sent", engagementId: entry.engagementId });
    }
  }

  private setBackLocked(locked: boolean): void {
    if (locked === this.backLocked) return;
    this.backLocked = locked;
    this.emit({ type: "backLockChanged", locked });
  }

  private emit(event: HostEvent): void {
    for (const listener of this.listeners.get(event.type) ?? []) {
      try {
        listener(event);
      } catch {
        // A host listener's own error must not stop the loader or other listeners.
      }
    }
  }
}
