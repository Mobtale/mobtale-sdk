import { describe, expect, it } from "vitest";
import { adminCall } from "./admin-call.mjs";

const config = { apiUrl: "http://api", adminToken: "tok" };

describe("adminCall", () => {
  it("sends the admin token and JSON body", async () => {
    const seen = [];
    const fetchFn = async (url, init) => {
      seen.push({ url, init });
      return new Response(JSON.stringify({ brandId: "brd_1" }), { status: 201 });
    };
    await expect(adminCall(config, "POST", "/v1/admin/brands", { name: "A" }, fetchFn)).resolves.toEqual({
      brandId: "brd_1",
    });
    expect(seen[0].url).toBe("http://api/v1/admin/brands");
    expect(seen[0].init.headers.Authorization).toBe("Bearer tok");
    expect(seen[0].init.body).toBe('{"name":"A"}');
  });

  it("throws with the API's error code", async () => {
    const fetchFn = async () => new Response(JSON.stringify({ code: "INVALID_ADMIN_TOKEN" }), { status: 401 });
    await expect(adminCall(config, "GET", "/v1/admin/brands", undefined, fetchFn)).rejects.toThrow(
      "401 INVALID_ADMIN_TOKEN",
    );
  });
});
