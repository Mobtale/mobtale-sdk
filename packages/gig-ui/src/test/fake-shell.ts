import type { UiToShellMethod } from "@mobtale/bridge";
import type { ShellPort } from "../types/shell-port.js";

export type FakeShell = ShellPort & {
  calls: { name: UiToShellMethod; payload: Record<string, unknown> }[];
  callsNamed: (name: UiToShellMethod) => Record<string, unknown>[];
  failing: Set<UiToShellMethod>;
};

export function fakeShell(): FakeShell {
  const calls: FakeShell["calls"] = [];
  const failing = new Set<UiToShellMethod>();
  return {
    calls,
    failing,
    callsNamed: (name) => calls.filter((call) => call.name === name).map((call) => call.payload),
    request: (name, payload = {}) => {
      calls.push({ name, payload });
      return failing.has(name) ? Promise.reject(new Error(`${name} failed`)) : Promise.resolve({});
    },
  };
}
