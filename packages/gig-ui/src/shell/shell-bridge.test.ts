import { createEvent, createResponse, type BridgeMessage } from "@mobtale/bridge";
import { expect, it, vi } from "vitest";
import { manualTimers } from "../test/manual-timers.js";
import { ShellBridge } from "./shell-bridge.js";
import { ShellBridgeError } from "./shell-bridge-error.js";

function setup() {
  const sent: BridgeMessage[] = [];
  const timers = manualTimers();
  const bridge = new ShellBridge({
    post: (message) => sent.push(message),
    timeoutMs: 5000,
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });
  return { bridge, sent, timers };
}

it("resolves a request with the shell's response payload", async () => {
  const { bridge, sent } = setup();
  const answer = bridge.request("getSession");
  const [request] = sent;
  if (!request) throw new Error("nothing sent");
  expect(request).toMatchObject({ type: "request", name: "getSession" });
  bridge.receive(createResponse(request, { sessionToken: "sdk_1" }));
  await expect(answer).resolves.toEqual({ sessionToken: "sdk_1" });
});

it("rejects with the shell's error", async () => {
  const { bridge, sent } = setup();
  const answer = bridge.request("queueCompletion", { engagementId: "eng_1" });
  bridge.receive(createResponse(sent[0] as BridgeMessage, {}, { code: "QUEUE_FULL", message: "full" }));
  await expect(answer).rejects.toMatchObject({ code: "QUEUE_FULL" });
});

it("times out when the shell never answers", async () => {
  const { bridge, timers } = setup();
  const answer = bridge.request("getSession");
  timers.fireAll();
  await expect(answer).rejects.toBeInstanceOf(ShellBridgeError);
});

it("waits as long as a request asks, or the default otherwise", () => {
  const { bridge, timers } = setup();
  void bridge.request("refreshSession", {}, 15_000).catch(() => undefined);
  void bridge.request("getSession").catch(() => undefined);
  expect(timers.pendingDelaysMs()).toEqual([15_000, 5000]);
  timers.fireAll();
});

it("drops responses it did not ask for, unknown messages and late answers", async () => {
  const { bridge, sent, timers } = setup();
  bridge.receive({ v: 1, id: "nope", type: "response", name: "getSession", payload: {} });
  bridge.receive("not json");
  bridge.receive({ v: 2, id: "x", type: "event", name: "networkChanged", payload: {} });
  const answer = bridge.request("getSession");
  timers.fireAll();
  await expect(answer).rejects.toMatchObject({ code: "TIMEOUT" });
  expect(() => bridge.receive(createResponse(sent[0] as BridgeMessage, {}))).not.toThrow();
});

it("rejects when the message cannot be posted", async () => {
  const bridge = new ShellBridge({
    post: () => {
      throw new Error("detached");
    },
    timeoutMs: 5000,
  });
  await expect(bridge.request("getSession")).rejects.toMatchObject({ code: "POST_FAILED" });
});

it("passes shell events to listeners until they unsubscribe", () => {
  const { bridge } = setup();
  const listener = vi.fn();
  const unsubscribe = bridge.on("networkChanged", listener);
  bridge.receive(createEvent("networkChanged", { online: false }));
  unsubscribe();
  bridge.receive(createEvent("networkChanged", { online: true }));
  expect(listener).toHaveBeenCalledOnce();
  expect(listener).toHaveBeenCalledWith({ online: false });
});

it("rejects what is still waiting when disposed", async () => {
  const { bridge } = setup();
  const answer = bridge.request("getSession");
  bridge.dispose();
  await expect(answer).rejects.toMatchObject({ code: "DISPOSED" });
});
