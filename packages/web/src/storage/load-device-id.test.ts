import { expect, it } from "vitest";
import { loadDeviceId } from "./load-device-id.js";
import { memoryStore } from "./memory-store.js";

it("creates an id once and reuses it", () => {
  const store = memoryStore();
  expect(loadDeviceId(store, () => "abcdef1234")).toBe("dev_abcdef1234");
  expect(loadDeviceId(store, () => "zzzzzzzzzz")).toBe("dev_abcdef1234");
});

it("replaces a stored value that is not one of its ids", () => {
  const store = memoryStore();
  store.set("mobtale.deviceId", "someone@example.com");
  expect(loadDeviceId(store, () => "abcdef1234")).toBe("dev_abcdef1234");
});
