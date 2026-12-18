import { expect, it } from "vitest";
import { validateInitOptions } from "./validate-init-options.js";

const valid = { placementId: "plc_1", sessionToken: "sdk_1", environment: "sandbox" };

it("accepts the required options and allowed overrides", () => {
  expect(validateInitOptions(valid)).toBe(true);
  expect(
    validateInitOptions({
      ...valid,
      gigUiUrl: "http://localhost:5173/",
      apiBaseUrl: "http://localhost:8080",
      refreshSessionToken: async () => "sdk_2",
    }),
  ).toBe(true);
});

it.each([
  [null],
  ["plc_1"],
  [{ ...valid, placementId: "" }],
  [{ ...valid, sessionToken: 1 }],
  [{ ...valid, environment: "staging" }],
  [{ ...valid, environment: undefined }],
  [{ ...valid, refreshSessionToken: "sdk_2" }],
  [{ ...valid, gigUiUrl: "http://gigs.example.com/" }],
  [{ ...valid, apiBaseUrl: "ftp://api.example.com" }],
])("rejects %j", (options) => {
  expect(validateInitOptions(options)).toBe(false);
});
