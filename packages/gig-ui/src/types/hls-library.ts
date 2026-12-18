// The part of hls.js the player uses, so the library stays a lazily loaded chunk.
export type HlsLibrary = {
  isSupported(): boolean;
  readonly Events: { readonly ERROR: string };
  new (config?: Record<string, unknown>): HlsInstance;
};

export type HlsInstance = {
  loadSource(url: string): void;
  attachMedia(media: HTMLMediaElement): void;
  on(event: string, listener: (event: string, data: { fatal?: boolean }) => void): void;
  destroy(): void;
};
