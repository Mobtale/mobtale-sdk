export type CachedConfig = {
  scope: string;
  expiresAtMs: number;
  config: Record<string, unknown>;
};
