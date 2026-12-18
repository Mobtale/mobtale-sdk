import { expect, it } from "vitest";
import { readRefreshedSessionToken } from "./read-refreshed-session-token.js";

it("reads the fresh token the shell sends back", () => {
  expect(readRefreshedSessionToken({ sessionToken: "sdk_new" })).toBe("sdk_new");
});

it.each([[{}], [{ sessionToken: "" }], [{ sessionToken: 42 }]])("finds no token in %j", (payload) => {
  expect(readRefreshedSessionToken(payload)).toBeUndefined();
});
