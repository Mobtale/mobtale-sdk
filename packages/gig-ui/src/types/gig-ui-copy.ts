import type { RejectReason } from "./reject-reason.js";

type Message = { title: string; body?: string };

// Every word a user reads. Partners can override it later from config.
export type GigUiCopy = {
  zoneLoading: string;
  zoneEmpty: Message;
  zoneDailyCapReached: Message;
  zonePaused: Message;
  zoneOffline: Message;
  zoneError: Message;
  retry: string;
  cardReward: (credits: string) => string;
  start: string;
  videoLoading: string;
  videoFailed: string;
  processing: string;
  completedTitle: (credits: string) => string;
  completedBalance: (credits: string) => string;
  queued: Message;
  rejected: Record<RejectReason, Message>;
  close: string;
  // Used only when the partner config could not be read.
  creditNameFallback: string;
};
