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
] as const;

export type UiToShellMethod = (typeof uiToShellMethods)[number];
