import { expect, it } from "vitest";
import { testClient } from "../test/test-client.js";

it("sends the session token and the SDK headers the backend requires", async () => {
  const { client, calls } = testClient([{ status: 200, body: { gigs: [] } }]);
  await client.requestGigs({ placementId: "plc_1", maxGigs: 3 });
  const headers = calls[0]?.init.headers as Record<string, string>;
  expect(headers.Authorization).toBe("Bearer session-token");
  expect(headers["X-SDK-Version"]).toBe("0.1.0");
  expect(headers["X-Platform"]).toBe("web");
  expect(headers["X-Device-Id"]).toBe("device-1");
  expect(calls[0]?.url).toBe("https://api.dev.mobtale.com/v1/ad-requests");
});
