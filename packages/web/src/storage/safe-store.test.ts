import { expect, it } from "vitest";
import type { KeyValueStore } from "../types/key-value-store.js";
import { memoryStore } from "./memory-store.js";
import { safeStore } from "./safe-store.js";

const throwing: KeyValueStore = {
  get: () => {
    throw new Error("blocked");
  },
  set: () => {
    throw new Error("quota");
  },
  remove: () => {
    throw new Error("blocked");
  },
};

it("uses the backing store when it works", () => {
  const backing = memoryStore();
  const store = safeStore(backing);
  store.set("a", "1");
  expect(backing.get("a")).toBe("1");
  store.remove("a");
  expect(store.get("a")).toBeNull();
});

it("falls back to memory when the backing store throws", () => {
  const store = safeStore(throwing);
  store.set("a", "1");
  expect(store.get("a")).toBe("1");
  store.remove("a");
  expect(store.get("a")).toBeNull();
});

it("works with no backing store at all", () => {
  const store = safeStore(undefined);
  store.set("a", "1");
  expect(store.get("a")).toBe("1");
});
