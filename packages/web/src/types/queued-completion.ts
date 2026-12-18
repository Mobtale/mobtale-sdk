export type QueuedCompletion = {
  engagementId: string;
  request: Record<string, unknown>;
  queuedAtMs: number;
};
