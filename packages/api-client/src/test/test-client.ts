import type { ClientOptions } from "../client/client-options.js";
import { createApiClient } from "../client/create-api-client.js";
import type { MobtaleApiClient } from "../client/mobtale-api-client.js";
import { fakeFetch, type FakeResponse, type RecordedCall } from "./fake-fetch.js";

export function testClient(
  responses: FakeResponse[],
  overrides: Partial<ClientOptions> = {},
): {
  client: MobtaleApiClient;
  calls: RecordedCall[];
  sleeps: number[];
} {
  const { fetch, calls } = fakeFetch(responses);
  const sleeps: number[] = [];
  const client = createApiClient({
    baseUrl: "https://api.dev.mobtale.com/",
    sdkVersion: "0.1.0",
    platform: "web",
    deviceId: "device-1",
    getSessionToken: () => "session-token",
    fetch,
    random: () => 0.5,
    sleep: async (ms) => {
      sleeps.push(ms);
    },
    ...overrides,
  });
  return { client, calls, sleeps };
}
