import { expect, it } from "vitest";
import { parseSessionPayload } from "./parse-session-payload.js";

const valid = {
  sessionToken: "sdk_abc",
  deviceId: "dev_1",
  platform: "web",
  environment: "sandbox",
  placementId: "plc_1",
};

it("accepts a complete payload", () => {
  expect(parseSessionPayload(valid)).toEqual(valid);
});

it.each([
  [{ ...valid, sessionToken: "" }],
  [{ ...valid, sessionToken: 5 }],
  [{ ...valid, deviceId: undefined }],
  [{ ...valid, platform: "windows" }],
  [{ ...valid, environment: "staging" }],
  [{ ...valid, placementId: "x".repeat(2049) }],
])("rejects %j", (payload) => {
  expect(parseSessionPayload(payload)).toBeNull();
});
