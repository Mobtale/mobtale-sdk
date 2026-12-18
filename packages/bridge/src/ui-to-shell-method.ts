export const uiToShellMethods = [
  "getSession",
  "refreshSession",
  "getConfig",
  "emitEvent",
  "queueCompletion",
  "openRedemption",
  "haptic",
  "setBackLocked",
  "close",
  "setFrameHeight",
] as const;

export type UiToShellMethod = (typeof uiToShellMethods)[number];
