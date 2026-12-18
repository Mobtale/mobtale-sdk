export const shellToUiEvents = ["networkChanged", "lifecycle"] as const;

export type ShellToUiEvent = (typeof shellToUiEvents)[number];
