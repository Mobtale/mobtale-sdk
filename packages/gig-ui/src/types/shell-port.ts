import type { UiToShellMethod } from "@mobtale/bridge";

export type ShellPort = {
  request(name: UiToShellMethod, payload?: Record<string, unknown>): Promise<Record<string, unknown>>;
};
