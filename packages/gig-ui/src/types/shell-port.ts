import type { UiToShellMethod } from "@mobtale/bridge";

export type ShellPort = {
  request(
    name: UiToShellMethod,
    payload?: Record<string, unknown>,
    timeoutMs?: number,
  ): Promise<Record<string, unknown>>;
};
