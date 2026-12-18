import { expect, it } from "vitest";
import { defaultLoaderSettings } from "../settings/default-loader-settings.js";
import { CompletionQueue } from "./completion-queue.js";
import { memoryStore } from "./memory-store.js";

const request = { startToken: "stk_1", answerOptionId: "opt_yes", idempotencyKey: "key_1" };

function setup(settings = defaultLoaderSettings) {
  let now = 1_000_000;
  const store = memoryStore();
  const queue = new CompletionQueue(store, settings, () => now);
  return { queue, store, advance: (ms: number) => (now += ms), now: () => now };
}

it("keeps one entry per engagement", () => {
  const t = setup();
  t.queue.add({ engagementId: "eng_1", request, queuedAtMs: t.now() });
  t.queue.add({ engagementId: "eng_1", request: { ...request, idempotencyKey: "key_2" }, queuedAtMs: t.now() });
  t.queue.add({ engagementId: "eng_2", request, queuedAtMs: t.now() });
  expect(t.queue.list().map((entry) => entry.engagementId)).toEqual(["eng_1", "eng_2"]);
  expect(t.queue.list()[0]?.request).toMatchObject({ idempotencyKey: "key_2" });
});

it("drops entries older than the maximum age", () => {
  const t = setup();
  t.queue.add({ engagementId: "eng_1", request, queuedAtMs: t.now() });
  t.advance(defaultLoaderSettings.completionQueueMaxAgeMs + 1);
  expect(t.queue.list()).toEqual([]);
});

it("keeps only the newest entries past the limit", () => {
  const t = setup({ ...defaultLoaderSettings, completionQueueMaxEntries: 2 });
  for (const id of ["eng_1", "eng_2", "eng_3"]) t.queue.add({ engagementId: id, request, queuedAtMs: t.now() });
  expect(t.queue.list().map((entry) => entry.engagementId)).toEqual(["eng_2", "eng_3"]);
});

it("removes an entry and clears storage when empty", () => {
  const t = setup();
  t.queue.add({ engagementId: "eng_1", request, queuedAtMs: t.now() });
  t.queue.remove("eng_1");
  expect(t.store.get("mobtale.completionQueue.v1")).toBeNull();
});

it("ignores storage it cannot read", () => {
  const t = setup();
  t.store.set("mobtale.completionQueue.v1", "{not json");
  expect(t.queue.list()).toEqual([]);
  t.store.set("mobtale.completionQueue.v1", JSON.stringify([{ engagementId: 1 }, "x"]));
  expect(t.queue.list()).toEqual([]);
});
