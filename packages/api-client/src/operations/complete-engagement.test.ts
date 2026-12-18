import { expect, it } from "vitest";
import { newIdempotencyKey } from "../ids/new-idempotency-key.js";
import { testClient } from "../test/test-client.js";

it("posts the completion to the engagement's path with its idempotency key", async () => {
  const completion = { engagementId: "eng/1", status: "verified", creditsEarned: 4, balanceCredits: 4 };
  const { client, calls } = testClient([{ status: 200, body: completion }]);
  const idempotencyKey = newIdempotencyKey();

  await expect(
    client.completeEngagement("eng/1", { startToken: "st", answerOptionId: "opt_a", idempotencyKey }),
  ).resolves.toEqual(completion);
  expect(calls[0]?.url).toBe("https://api.dev.mobtale.com/v1/engagements/eng%2F1/complete");
  expect(JSON.parse(String(calls[0]?.init.body))).toMatchObject({ idempotencyKey, answerOptionId: "opt_a" });
});
