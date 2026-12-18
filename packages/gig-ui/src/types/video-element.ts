// The slice of HTMLVideoElement the player touches, so it can be faked in tests.
export type VideoElement = Pick<HTMLVideoElement, "canPlayType" | "removeAttribute" | "load" | "play"> & {
  src: string;
};
