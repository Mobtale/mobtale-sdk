import { uiToShellMethods, type UiToShellMethod } from "./ui-to-shell-method.js";

export function isUiToShellMethod(name: unknown): name is UiToShellMethod {
  return (uiToShellMethods as readonly unknown[]).includes(name);
}
