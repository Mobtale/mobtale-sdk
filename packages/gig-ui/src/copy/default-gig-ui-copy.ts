import type { GigUiCopy } from "../types/gig-ui-copy.js";

export const defaultGigUiCopy: GigUiCopy = {
  zoneLoading: "Loading offers",
  zoneEmpty: { title: "No offers right now", body: "Check back soon." },
  zoneDailyCapReached: { title: "You've reached today's limit", body: "More offers tomorrow." },
  zonePaused: { title: "Offers are paused", body: "Check back soon." },
  zoneOffline: { title: "You're offline", body: "Connect to the internet to see offers." },
  zoneError: { title: "Offers didn't load", body: "Try again in a moment." },
  retry: "Try again",
  cardReward: (credits) => `Watch and answer to earn ${credits}`,
  start: "Start",
  videoLoading: "Loading video",
  videoFailed: "The video didn't load. You can still answer the question.",
  processing: "Checking your answer",
  completedTitle: (credits) => `You earned ${credits}`,
  completedBalance: (credits) => `Your balance: ${credits}`,
  queued: { title: "Answer saved", body: "We'll send it when you're back online." },
  rejected: {
    fraud: { title: "Credits couldn't be applied" },
    expired: { title: "This offer has ended", body: "Try another one." },
    dailyCap: { title: "You've reached today's limit", body: "More offers tomorrow." },
    unavailable: { title: "Something went wrong", body: "Try another offer." },
  },
  close: "Close",
  creditNameFallback: "credits",
};
