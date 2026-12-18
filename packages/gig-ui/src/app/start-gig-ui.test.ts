import { expect, it } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import { fakeShell } from "../test/fake-shell.js";
import { startGigUi } from "./start-gig-ui.js";
import { StartGigUiError } from "./start-gig-ui-error.js";

const session = {
  sessionToken: "sdk_secret",
  deviceId: "dev_1",
  platform: "web",
  environment: "sandbox",
  placementId: "plc_1",
};

const partnerConfig = {
  partnerId: "pub_1",
  environment: "sandbox",
  minSdkVersion: "0.1.0",
  cacheTtlSeconds: 300,
  credit: { name: "Coins", valuePaise: 100 },
  theme: { mode: "dark", primaryColor: "#123456" },
  caps: { dailyCompletions: 5 },
  placements: [{ placementId: "plc_1", gigTypes: ["video_poll"] }],
  blockedBrandIds: [],
};

function setup(sessionPayload: Record<string, unknown>, configStatus = 200) {
  const shell = fakeShell();
  shell.request = async (name, payload = {}) => {
    shell.calls.push({ name, payload });
    return name === "getSession" ? sessionPayload : {};
  };
  const calls: { url: string; headers: Record<string, string> }[] = [];
  const fetch = (async (url: string, init: RequestInit = {}) => {
    calls.push({ url: String(url), headers: init.headers as Record<string, string> });
    const body = configStatus === 200 ? partnerConfig : { error: { code: "FORBIDDEN", message: "no" } };
    return new Response(JSON.stringify(body), {
      status: configStatus,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof globalThis.fetch;
  const start = () =>
    startGigUi({
      shell,
      settings: resolveGigUiSettings(),
      copy: defaultGigUiCopy,
      apiBaseUrls: { sandbox: "https://sandbox.example.com", live: "https://live.example.com" },
      sdkVersion: "0.1.0",
      fetch,
    });
  return { start, calls, shell };
}

it("starts with the shell's session against the API for its environment", async () => {
  const t = setup(session);
  const started = await t.start();
  expect(t.calls[0]?.url).toBe("https://sandbox.example.com/v1/partner/config");
  expect(t.calls[0]?.headers).toMatchObject({
    Authorization: "Bearer sdk_secret",
    "X-Platform": "web",
    "X-Device-Id": "dev_1",
    "X-SDK-Version": "0.1.0",
  });
  expect(started.theme).toEqual({ mode: "dark", primaryColor: "#123456" });
  expect(started.creditName).toBe("Coins");
  expect(started.controller.getState()).toEqual({ zone: { kind: "loading" } });
  started.events.stop();
});

it("uses the live API for a live session", async () => {
  const t = setup({ ...session, environment: "live" });
  (await t.start()).events.stop();
  expect(t.calls[0]?.url).toBe("https://live.example.com/v1/partner/config");
});

it("falls back to the default look when the config cannot be read", async () => {
  const t = setup(session, 403);
  const started = await t.start();
  expect(started.theme).toEqual({ mode: "system" });
  expect(started.creditName).toBe("credits");
  started.events.stop();
});

it("refuses a session it cannot use", async () => {
  await expect(setup({ ...session, environment: "staging" }).start()).rejects.toBeInstanceOf(StartGigUiError);
});

it("renews an expired session through the shell and sends the call again", async () => {
  const shell = fakeShell();
  shell.request = async (name, payload = {}) => {
    shell.calls.push({ name, payload });
    if (name === "getSession") return session;
    return name === "refreshSession" ? { sessionToken: "sdk_renewed" } : {};
  };
  const tokens: string[] = [];
  const fetch = (async (_url: string, init: RequestInit = {}) => {
    const authorization = (init.headers as Record<string, string>)["Authorization"] ?? "";
    tokens.push(authorization);
    const expired = authorization === "Bearer sdk_secret";
    const body = expired ? { code: "SESSION_EXPIRED", message: "expired" } : partnerConfig;
    return new Response(JSON.stringify(body), {
      status: expired ? 401 : 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof globalThis.fetch;
  const started = await startGigUi({
    shell,
    settings: resolveGigUiSettings(),
    copy: defaultGigUiCopy,
    apiBaseUrls: { sandbox: "https://sandbox.example.com", live: "https://live.example.com" },
    sdkVersion: "0.1.0",
    fetch,
  });
  expect(tokens).toEqual(["Bearer sdk_secret", "Bearer sdk_renewed"]);
  expect(shell.callsNamed("refreshSession")).toHaveLength(1);
  expect(started.creditName).toBe("Coins");
  started.events.stop();
});

it("uses the shell's cached config and does not read it from the API", async () => {
  const t = setup(session);
  t.shell.request = async (name, payload = {}) => {
    t.shell.calls.push({ name, payload });
    if (name === "getSession") return session;
    return name === "getConfig" ? { config: { ...partnerConfig, credit: { name: "Gems", valuePaise: 100 } } } : {};
  };
  const started = await t.start();
  expect(started.creditName).toBe("Gems");
  expect(started.theme).toEqual({ mode: "dark", primaryColor: "#123456" });
  expect(t.calls.filter((call) => call.url.endsWith("/v1/partner/config"))).toHaveLength(0);
  started.events.stop();
});
