import { adminCall } from "./admin-call.mjs";

// Sets up what the recording shows: a brand, a publisher with a web app,
// placement and sandbox key, a funded Video Poll campaign, and a publisher
// dashboard user. Names carry a run id so runs don't collide.
export async function seedFlow(config, runId) {
  const call = (method, path, body) => adminCall(config, method, path, body);
  const { brandId } = await call("POST", "/v1/admin/brands", { name: `Acme Foods ${runId}` });
  const { publisherId } = await call("POST", "/v1/admin/publishers", { name: `Demo Rewards ${runId}` });
  const { appId } = await call("POST", `/v1/admin/publishers/${publisherId}/apps`, {
    name: "Demo web app",
    platform: "web",
  });
  const { placementId } = await call("POST", `/v1/admin/apps/${appId}/placements`, {
    name: "Rewards wall",
    gigTypes: ["video_poll"],
  });
  const { secret } = await call("POST", `/v1/admin/apps/${appId}/api-credentials`, { environment: "sandbox" });
  const now = Date.now();
  const { campaignId } = await call("POST", "/v1/admin/campaigns", {
    brandId,
    name: `Acme summer poll ${runId}`,
    gigType: "video_poll",
    pricePaise: 1000,
    rewardCredits: 5,
    startsAt: new Date(now - 60_000).toISOString(),
    endsAt: new Date(now + 86_400_000).toISOString(),
    placementIds: [placementId],
    creative: {
      durationMs: config.videoSeconds * 1000,
      thumbnailUrl: config.thumbnailUrl,
      renditions: [{ heightPx: 480, url: config.videoUrl }],
    },
    poll: { question: "Would you try Acme's new snack?", options: ["Yes", "Maybe", "No"] },
  });
  await call("POST", `/v1/admin/campaigns/${campaignId}/fund`, {
    amountPaise: 100_000,
    idempotencyKey: `record-${runId}`,
  });
  await call("POST", `/v1/admin/campaigns/${campaignId}/approve`);
  const publisherUser = await call("POST", "/v1/admin/dashboard-users", {
    name: `Publisher ${runId}`,
    role: "publisher",
    publisherId,
  });
  return {
    brandId,
    publisherId,
    appId,
    placementId,
    campaignId,
    sandboxSecret: secret,
    publisherToken: publisherUser.token,
  };
}
