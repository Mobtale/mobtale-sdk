import { ApiError, type EngagementSession, type Gig } from "@mobtale/api-client";

export const testGig: Gig = {
  deliveryId: "dlv_1",
  deliveryExpiresAt: "2026-12-18T10:00:00Z",
  gigType: "video_poll",
  brand: { brandId: "brd_1", name: "Brand" },
  rewardCredits: 5,
  creative: {
    durationMs: 15000,
    thumbnailUrl: "https://cdn.example.com/t.jpg",
    renditions: [{ heightPx: 480, url: "https://cdn.example.com/480.m3u8" }],
  },
  poll: {
    question: "Would you try it?",
    options: [
      { optionId: "opt_yes", label: "Yes" },
      { optionId: "opt_no", label: "No" },
    ],
  },
};

export const otherGig: Gig = { ...testGig, deliveryId: "dlv_2" };

export const testEngagement: EngagementSession = {
  engagementId: "eng_1",
  startToken: "stk_1",
  startedAt: "2026-12-18T09:00:00Z",
  startTokenExpiresAt: "2026-12-18T09:30:00Z",
};

export function apiError(code: ApiError["code"], retryable = false): ApiError {
  return new ApiError(code, "test", retryable ? 503 : 400, retryable);
}
