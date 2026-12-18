import { expect, it } from "vitest";
import { createRequest } from "./create-request.js";

it("gives every request a fresh id", () => {
  expect(createRequest("close").id).not.toBe(createRequest("close").id);
});
