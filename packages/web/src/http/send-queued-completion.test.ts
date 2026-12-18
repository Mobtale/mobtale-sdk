import { expect, it } from "vitest";
import type { Session } from "../types/session.js";
import { sendQueuedCompletion } from "./send-queued-completion.js";

const session: Session = {
  sessionToken: "sdk_1",
  deviceId: "dev_1",
  environment: "sandbox",
  placementId: "plc_1",
  apiBaseUrl: "https://api.example.com",
  gigUiUrl: "https://gigs.example.com/",
};
const entry = {
  engagementId: "eng/1",
  request: { startToken: "stk_1", answerOptionId: "opt_yes", idempotencyKey: "key_1" },
  queuedAtMs: 0,
};

function send(respond: () => Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return respond();
  }) as unknown as typeof globalThis.fetch;
  const result = sendQueuedCompletion(entry, {
    fetch,
    session,
    sdkVersion: "0.1.0",
    requestId: "req_1",
    timeoutMs: 1000,
  });
  return { result, calls };
}

it("posts the stored completion with the session's headers", async () => {
  const { result, calls } = send(async () => new Response("{}", { status: 200 }));
  expect(await result).toBe("sent");
  expect(calls[0]?.url).toBe("https://api.example.com/v1/engagements/eng%2F1/complete");
  expect(calls[0]?.init.method).toBe("POST");
  expect(calls[0]?.init.headers).toMatchObject({
    Authorization: "Bearer sdk_1",
    "X-Platform": "web",
    "X-Device-Id": "dev_1",
    "X-SDK-Version": "0.1.0",
    "X-Request-ID": "req_1",
  });
  expect(JSON.parse(String(calls[0]?.init.body))).toEqual(entry.request);
});

it.each([
  [503, "retryLater"],
  [429, "retryLater"],
  [409, "dropped"],
  [403, "dropped"],
  [401, "retryLater"],
])("a %i response means %s", async (status, expected) => {
  expect(await send(async () => new Response("{}", { status })).result).toBe(expected);
});

it("tries again later when the network fails", async () => {
  expect(await send(() => Promise.reject(new TypeError("offline"))).result).toBe("retryLater");
});
