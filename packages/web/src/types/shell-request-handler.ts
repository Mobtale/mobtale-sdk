import type { UiToShellMethod } from "@mobtale/bridge";

export type ShellRequestHandler = (
  name: UiToShellMethod,
  payload: Record<string, unknown>,
) => Promise<Record<string, unknown>>;
