import type { Gig } from "@mobtale/api-client";

// Sample data for the screens preview only; it never ships in the hosted UI.
export const previewGig: Gig = {
  deliveryId: "dlv_preview",
  deliveryExpiresAt: "2030-01-01T00:00:00Z",
  gigType: "video_poll",
  brand: { brandId: "brd_preview", name: "Mango Fizz" },
  rewardCredits: 5,
  creative: {
    durationMs: 15000,
    thumbnailUrl:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='9'><rect width='16' height='9' fill='%23F5A623'/></svg>",
    renditions: [],
  },
  poll: {
    question: "Would you try Mango Fizz?",
    options: [
      { optionId: "opt_yes", label: "Yes, today" },
      { optionId: "opt_maybe", label: "Maybe later" },
      { optionId: "opt_no", label: "Not for me" },
    ],
  },
};
