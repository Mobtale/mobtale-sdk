import { createRequest, type BridgeMessage, type UiToShellMethod } from "@mobtale/bridge";
import { describe, expect, it, vi } from "vitest";
import { defaultLoaderSettings } from "../settings/default-loader-settings.js";
import { fakeEnvironment } from "../test/fake-environment.js";
import { MicrogigSdk } from "./microgig-sdk.js";

const options = { placementId: "plc_1", sessionToken: "sdk_1", environment: "sandbox" as const };
const gigUiOrigin = "https://gigs.dev.mobtale.com";
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const queued = {
  engagementId: "eng_1",
  request: { startToken: "stk_1", answerOptionId: "opt_yes", idempotencyKey: "key_1" },
};

function setup() {
  const env = fakeEnvironment();
  const sdk = new MicrogigSdk({ environment: env, settings: defaultLoaderSettings, sdkVersion: "0.1.0" });
  return { sdk, env };
}

async function shown(initOptions: Record<string, unknown> = options) {
  const t = setup();
  await t.sdk.init(initOptions);
  const handle = t.sdk.showGigZone({});
  const frame = t.env.frames[0];
  if (!frame) throw new Error("no frame");
  const ask = async (name: UiToShellMethod, payload: Record<string, unknown> = {}) => {
    const request = createRequest(name, payload);
    t.env.sendMessage({ source: frame.contentWindow, origin: gigUiOrigin, data: request });
    await flush();
    const answer = t.env.posted
      .map((entry) => entry.message as BridgeMessage)
      .find((message) => message.id === request.id);
    return answer;
  };
  return { ...t, handle, frame, ask };
}

describe("init", () => {
  it("says so when there is no browser", async () => {
    const sdk = new MicrogigSdk({ environment: undefined, settings: defaultLoaderSettings, sdkVersion: "0.1.0" });
    expect(await sdk.init(options)).toEqual({ ok: false, code: "NOT_IN_BROWSER" });
  });

  it("refuses bad options without throwing", async () => {
    const { sdk } = setup();
    expect(await sdk.init({ ...options, environment: "prod" })).toEqual({ ok: false, code: "INVALID_OPTIONS" });
    expect(await sdk.init(undefined)).toEqual({ ok: false, code: "INVALID_OPTIONS" });
  });

  it("can be called again with a new token and keeps the device id", async () => {
    const t = await shown();
    await t.sdk.init({ ...options, sessionToken: "sdk_2" });
    expect((await t.ask("getSession"))?.payload).toEqual({
      sessionToken: "sdk_2",
      deviceId: "dev_id00000001",
      platform: "web",
      environment: "sandbox",
      placementId: "plc_1",
    });
  });
});

describe("showGigZone", () => {
  it("shows nothing before init", () => {
    const { sdk, env } = setup();
    expect(sdk.showGigZone({}).isShown).toBe(false);
    expect(env.frames).toEqual([]);
  });

  it("opens the Gig UI for the environment with the host page's origin and a sandbox watermark", async () => {
    const t = await shown();
    expect(t.handle.isShown).toBe(true);
    expect(t.frame.request).toMatchObject({
      src: "https://gigs.dev.mobtale.com/?shellOrigin=https%3A%2F%2Fpartner.example.com",
      watermark: "Sandbox",
      minHeightPx: 320,
    });
  });

  it("has no watermark live and honours a local Gig UI", async () => {
    const t = await shown({ ...options, environment: "live", gigUiUrl: "http://localhost:5173/" });
    expect(t.frame.request.src).toBe("http://localhost:5173/?shellOrigin=https%3A%2F%2Fpartner.example.com");
    expect(t.frame.request.watermark).toBeUndefined();
  });

  it("returns a hidden handle when the frame cannot be made", async () => {
    const { sdk, env } = setup();
    env.createFrame = () => {
      throw new Error("not an element");
    };
    await sdk.init(options);
    expect(sdk.showGigZone("nope").isShown).toBe(false);
  });

  it("removes the frame and its listeners on destroy", async () => {
    const t = await shown();
    t.handle.destroy();
    t.handle.destroy();
    expect(t.frame.removed).toBe(true);
    expect(t.env.listenerCount()).toBe(0);
  });

  it("tells the Gig UI about the network and the page's visibility", async () => {
    const t = await shown();
    t.env.goOnline(false);
    t.env.setVisible(false);
    const events = t.env.posted.map((entry) => entry.message as BridgeMessage);
    expect(events.map((event) => [event.name, event.payload])).toEqual([
      ["networkChanged", { online: false }],
      ["lifecycle", { state: "background" }],
    ]);
    expect(t.env.posted.every((entry) => entry.targetOrigin === gigUiOrigin)).toBe(true);
  });
});

describe("requests from the Gig UI", () => {
  it("ignores messages from other windows", async () => {
    const t = await shown();
    t.env.sendMessage({ source: {}, origin: gigUiOrigin, data: createRequest("getSession") });
    await flush();
    expect(t.env.posted).toEqual([]);
  });

  it("passes SDK events to the host's listeners, and contains a listener's error", async () => {
    const t = await shown();
    const listener = vi.fn();
    t.sdk.on("sdkEvent", () => {
      throw new Error("host bug");
    });
    t.sdk.on("sdkEvent", listener);
    await t.ask("emitEvent", { name: "gig_completed", deliveryId: "dlv_1", properties: { creditsEarned: 5 } });
    expect(listener).toHaveBeenCalledWith({
      type: "sdkEvent",
      name: "gig_completed",
      deliveryId: "dlv_1",
      properties: { creditsEarned: 5 },
    });
  });

  it("reports back lock changes once each", async () => {
    const t = await shown();
    const listener = vi.fn();
    t.sdk.on("backLockChanged", listener);
    await t.ask("setBackLocked", { locked: true });
    await t.ask("setBackLocked", { locked: true });
    t.handle.destroy();
    expect(listener.mock.calls).toEqual([
      [{ type: "backLockChanged", locked: true }],
      [{ type: "backLockChanged", locked: false }],
    ]);
  });

  it("vibrates for a haptic and passes on close and redemption", async () => {
    const t = await shown();
    const close = vi.fn();
    const redeem = vi.fn();
    t.sdk.on("closeRequested", close);
    t.sdk.on("redemptionRequested", redeem);
    await t.ask("haptic", { kind: "success" });
    await t.ask("close");
    await t.ask("openRedemption");
    expect(t.env.vibrations).toEqual([20]);
    expect(close).toHaveBeenCalledOnce();
    expect(redeem).toHaveBeenCalledOnce();
  });

  it("reads the partner config once and answers from the cache after that", async () => {
    const t = await shown();
    const config = { partnerId: "pub_1", cacheTtlSeconds: 300 };
    t.env.responses.push({ status: 200, body: config });
    expect((await t.ask("getConfig"))?.payload).toEqual({ config });
    expect((await t.ask("getConfig"))?.payload).toEqual({ config });
    const nextPage = new MicrogigSdk({ environment: t.env, settings: defaultLoaderSettings, sdkVersion: "0.1.0" });
    await nextPage.init(options);
    nextPage.showGigZone({});
    const request = createRequest("getConfig");
    t.env.sendMessage({ source: t.env.frames[1]?.contentWindow, origin: gigUiOrigin, data: request });
    await flush();
    const answer = t.env.posted.map((entry) => entry.message as BridgeMessage).find((m) => m.id === request.id);
    expect(answer?.payload).toEqual({ config });
    const configReads = t.env.fetched.filter((call) => call.url.endsWith("/v1/partner/config"));
    expect(configReads).toHaveLength(1);
    expect(configReads[0]?.init.headers).toMatchObject({ Authorization: "Bearer sdk_1" });
  });

  it("reads the config again each time when the server allows no caching", async () => {
    const t = await shown();
    t.env.responses.push({ status: 200, body: { partnerId: "pub_1" } }, { status: 200, body: { partnerId: "pub_1" } });
    await t.ask("getConfig");
    await t.ask("getConfig");
    expect(t.env.fetched.filter((call) => call.url.endsWith("/v1/partner/config"))).toHaveLength(2);
  });

  it("says the config is unavailable when the server refuses, so the Gig UI reads it itself", async () => {
    const t = await shown();
    t.env.responses.push({ status: 401, body: { code: "SESSION_EXPIRED" } });
    expect((await t.ask("getConfig"))?.error?.code).toBe("UNAVAILABLE");
  });

  it("sizes the frame to the height the Gig UI asks for, within its limits", async () => {
    const t = await shown();
    expect((await t.ask("setFrameHeight", { heightPx: 612.4 }))?.payload).toEqual({});
    expect(t.frame.heightPx).toBe(613);
    await t.ask("setFrameHeight", { heightPx: 10 });
    expect(t.frame.heightPx).toBe(defaultLoaderSettings.frameMinHeightPx);
    await t.ask("setFrameHeight", { heightPx: 1_000_000 });
    expect(t.frame.heightPx).toBe(defaultLoaderSettings.frameMaxHeightPx);
    expect((await t.ask("setFrameHeight", { heightPx: "tall" }))?.error?.code).toBe("INVALID_REQUEST");
  });

  it("refreshes the session through the partner's callback", async () => {
    const t = await shown({ ...options, refreshSessionToken: async () => "sdk_fresh" });
    expect((await t.ask("refreshSession"))?.payload).toEqual({ sessionToken: "sdk_fresh" });
    expect((await t.ask("getSession"))?.payload).toMatchObject({ sessionToken: "sdk_fresh" });
  });

  it("says when it cannot refresh the session", async () => {
    const without = await shown();
    expect((await without.ask("refreshSession"))?.error?.code).toBe("NOT_SUPPORTED");
    const failing = await shown({ ...options, refreshSessionToken: () => Promise.reject(new Error("down")) });
    expect((await failing.ask("refreshSession"))?.error?.code).toBe("REFRESH_FAILED");
  });
});

describe("the offline completion queue", () => {
  it("keeps a queued completion and sends it once back online", async () => {
    const t = await shown();
    t.env.online = false;
    expect((await t.ask("queueCompletion", queued))?.error).toBeUndefined();
    const sent = vi.fn();
    t.sdk.on("sdkEvent", sent);
    t.env.goOnline(true);
    await flush();
    expect(t.env.fetched.map((call) => call.url)).toEqual([
      "https://api.dev.mobtale.com/v1/engagements/eng_1/complete",
    ]);
    expect(sent).toHaveBeenCalledWith({ type: "sdkEvent", name: "queued_completion_sent", engagementId: "eng_1" });
    await t.sdk.flushQueue();
    expect(t.env.fetched).toHaveLength(1);
  });

  it("refuses a malformed completion", async () => {
    const t = await shown();
    expect((await t.ask("queueCompletion", { engagementId: "eng_1" }))?.error?.code).toBe("INVALID_REQUEST");
  });

  it("keeps it when the server is down and sends it on the next init", async () => {
    const t = await shown();
    t.env.online = false;
    await t.ask("queueCompletion", queued);
    t.env.online = true;
    t.env.responses.push(503);
    await t.sdk.flushQueue();
    await t.sdk.init(options);
    await t.sdk.flushQueue();
    expect(t.env.fetched).toHaveLength(2);
  });

  it("drops one the server refused", async () => {
    const t = await shown();
    t.env.online = false;
    await t.ask("queueCompletion", queued);
    t.env.online = true;
    t.env.responses.push(409);
    await t.sdk.flushQueue();
    await t.sdk.flushQueue();
    expect(t.env.fetched).toHaveLength(1);
  });
});
