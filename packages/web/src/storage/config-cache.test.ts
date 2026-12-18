import { expect, it } from "vitest";
import { ConfigCache } from "./config-cache.js";
import { memoryStore } from "./memory-store.js";
import { storageKeys } from "./storage-keys.js";

function setup() {
  const store = memoryStore();
  let now = 1_000;
  const cache = new ConfigCache(store, () => now);
  return { store, cache, advance: (ms: number) => (now += ms) };
}

it("returns the config until it expires", () => {
  const t = setup();
  t.cache.write("sandbox https://api", { partnerId: "pub_1" }, 300_000);
  t.advance(299_999);
  expect(t.cache.read("sandbox https://api")).toEqual({ partnerId: "pub_1" });
  t.advance(1);
  expect(t.cache.read("sandbox https://api")).toBeUndefined();
});

it("keeps one environment's config away from another", () => {
  const t = setup();
  t.cache.write("sandbox https://api", { partnerId: "pub_1" }, 300_000);
  expect(t.cache.read("live https://api")).toBeUndefined();
});

it("stores nothing when the server allows no caching", () => {
  const t = setup();
  t.cache.write("sandbox https://api", { partnerId: "pub_1" }, 300_000);
  t.cache.write("sandbox https://api", { partnerId: "pub_1" }, 0);
  expect(t.store.get(storageKeys.partnerConfig)).toBeNull();
});

it.each([["not json"], [JSON.stringify({ scope: "x", expiresAtMs: 5_000, config: [] })], [JSON.stringify(null)]])(
  "ignores a damaged entry %s",
  (raw) => {
    const t = setup();
    t.store.set(storageKeys.partnerConfig, raw);
    expect(t.cache.read("x")).toBeUndefined();
  },
);
