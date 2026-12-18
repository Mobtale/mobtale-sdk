export type FrameLike = {
  contentWindow: unknown;
  remove(): void;
  setHeightPx(heightPx: number): void;
};
