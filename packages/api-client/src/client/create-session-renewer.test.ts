import { describe, expect, it } from "vitest";
import { createSessionRenewer } from "./create-session-renewer.js";

describe("createSessionRenewer", () => {
  it("reports no renewal when nothing can refresh the session", async () => {
    await expect(createSessionRenewer()()).resolves.toBe(false);
  });

  it("reports a renewal when a fresh token comes back", async () => {
    await expect(createSessionRenewer(async () => "fresh")()).resolves.toBe(true);
  });

  it("reports no renewal for an empty token or a failed refresh", async () => {
    await expect(createSessionRenewer(async () => "")()).resolves.toBe(false);
    await expect(createSessionRenewer(() => Promise.reject(new Error("down")))()).resolves.toBe(false);
  });

  it("asks once for calls that expire together, and again for a later expiry", async () => {
    let asked = 0;
    const renew = createSessionRenewer(async () => {
      asked++;
      return `token-${asked}`;
    });
    await Promise.all([renew(), renew(), renew()]);
    expect(asked).toBe(1);
    await renew();
    expect(asked).toBe(2);
  });
});
