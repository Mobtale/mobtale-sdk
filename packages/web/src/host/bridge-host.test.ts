import { createRequest, type BridgeMessage } from "@mobtale/bridge";
import { expect, it, vi } from "vitest";
import { BridgeHost } from "./bridge-host.js";
import { ShellRequestError } from "./shell-request-error.js";

const frameWindow = {};
const gigUiOrigin = "https://gigs.example.com";

function setup(handle = vi.fn(async () => ({ ok: true }))) {
  const posted: { message: BridgeMessage; targetOrigin: string }[] = [];
  const host = new BridgeHost({
    frame: { contentWindow: frameWindow, remove: () => {}, setHeightPx: () => {} },
    gigUiOrigin,
    post: (message, targetOrigin) => posted.push({ message: message as BridgeMessage, targetOrigin }),
    handle,
  });
  return { host, posted, handle };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

it("answers a request from its frame at the Gig UI's origin", async () => {
  const t = setup();
  const request = createRequest("getSession", {});
  t.host.receive({ source: frameWindow, origin: gigUiOrigin, data: request });
  await flush();
  expect(t.handle).toHaveBeenCalledWith("getSession", {});
  expect(t.posted).toEqual([
    {
      message: { v: 1, id: request.id, type: "response", name: "getSession", payload: { ok: true } },
      targetOrigin: gigUiOrigin,
    },
  ]);
});

it.each([
  ["another window", { source: {}, origin: gigUiOrigin, data: createRequest("getSession") }],
  ["another origin", { source: frameWindow, origin: "https://evil.example.com", data: createRequest("getSession") }],
  ["a malformed message", { source: frameWindow, origin: gigUiOrigin, data: "{" }],
  [
    "a shell event sent as a request",
    {
      source: frameWindow,
      origin: gigUiOrigin,
      data: { v: 1, id: "1", type: "request", name: "networkChanged", payload: {} },
    },
  ],
  [
    "a response",
    {
      source: frameWindow,
      origin: gigUiOrigin,
      data: { v: 1, id: "1", type: "response", name: "getSession", payload: {} },
    },
  ],
])("drops %s", async (_, event) => {
  const t = setup();
  t.host.receive(event);
  await flush();
  expect(t.handle).not.toHaveBeenCalled();
  expect(t.posted).toEqual([]);
});

it("answers with the handler's error code, or a generic one", async () => {
  const t = setup(
    vi
      .fn()
      .mockRejectedValueOnce(new ShellRequestError("NOT_SUPPORTED", "no"))
      .mockRejectedValueOnce(new Error("secret detail")),
  );
  t.host.receive({ source: frameWindow, origin: gigUiOrigin, data: createRequest("getConfig") });
  t.host.receive({ source: frameWindow, origin: gigUiOrigin, data: createRequest("getConfig") });
  await flush();
  expect(t.posted.map((entry) => entry.message.error)).toEqual([
    { code: "NOT_SUPPORTED", message: "no" },
    { code: "INTERNAL", message: "the request failed" },
  ]);
});

it("sends shell events to the Gig UI's origin only", () => {
  const t = setup();
  t.host.sendEvent("networkChanged", { online: false });
  expect(t.posted[0]).toMatchObject({
    message: { type: "event", name: "networkChanged", payload: { online: false } },
    targetOrigin: gigUiOrigin,
  });
});

it("survives a frame that is already gone", () => {
  const host = new BridgeHost({
    frame: { contentWindow: frameWindow, remove: () => {}, setHeightPx: () => {} },
    gigUiOrigin,
    post: () => {
      throw new Error("detached");
    },
    handle: async () => ({}),
  });
  expect(() => host.sendEvent("lifecycle", { state: "background" })).not.toThrow();
});
