import type { BridgeName } from "./bridge-name.js";
import { shellToUiEvents } from "./shell-to-ui-event.js";
import { uiToShellMethods } from "./ui-to-shell-method.js";

const allowedNames: ReadonlySet<string> = new Set([...uiToShellMethods, ...shellToUiEvents]);

export function isBridgeName(name: unknown): name is BridgeName {
  return typeof name === "string" && allowedNames.has(name);
}
