import { describe, expect, it } from "vitest";
import { createRequest } from "./create-request.js";
import { createResponse } from "./create-response.js";
import { parseBridgeMessage } from "./parse-bridge-message.js";

describe("parseBridgeMessage", () => {
  it("accepts a request as an object or as JSON text", () => {
    const request = createRequest("getSession");
    expect(parseBridgeMessage(request)).toEqual(request);
    expect(parseBridgeMessage(JSON.stringify(request))).toEqual(request);
  });

  it("keeps the request id on the response", () => {
    const request = createRequest("setBackLocked", { locked: true });
    const response = createResponse(request, {}, { code: "UNSUPPORTED", message: "no back button" });
    expect(parseBridgeMessage(response)).toMatchObject({
      id: request.id,
      type: "response",
      error: { code: "UNSUPPORTED" },
    });
  });

  it.each([
    ["a method that is not allowlisted", { v: 1, id: "m1", type: "request", name: "evalScript", payload: {} }],
    ["another protocol version", { v: 2, id: "m1", type: "request", name: "getSession", payload: {} }],
    ["an unknown message type", { v: 1, id: "m1", type: "command", name: "getSession", payload: {} }],
    ["a missing id", { v: 1, type: "request", name: "getSession", payload: {} }],
    ["an overlong id", { v: 1, id: "x".repeat(65), type: "request", name: "getSession", payload: {} }],
    ["a payload that is not an object", { v: 1, id: "m1", type: "request", name: "getSession", payload: [1] }],
    ["invalid JSON", "{not json"],
    ["null", null],
  ])("drops %s", (_, raw) => {
    expect(parseBridgeMessage(raw)).toBeNull();
  });
});
