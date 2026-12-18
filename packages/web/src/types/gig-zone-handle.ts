export type GigZoneHandle = {
  // False when init() has not succeeded or the container could not take the frame.
  isShown: boolean;
  destroy(): void;
};
