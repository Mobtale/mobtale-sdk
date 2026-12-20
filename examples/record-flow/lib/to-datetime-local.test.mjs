import { describe, expect, it } from "vitest";
import { toDatetimeLocal } from "./to-datetime-local.mjs";

describe("toDatetimeLocal", () => {
  it("writes the wall-clock time in the given zone", () => {
    const date = new Date(Date.UTC(2026, 11, 20, 19, 5, 0));
    expect(toDatetimeLocal(date, "Asia/Kolkata")).toBe("2026-12-21T00:35");
    expect(toDatetimeLocal(date, "UTC")).toBe("2026-12-20T19:05");
  });
});
