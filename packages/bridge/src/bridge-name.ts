import type { ShellToUiEvent } from "./shell-to-ui-event.js";
import type { UiToShellMethod } from "./ui-to-shell-method.js";

export type BridgeName = UiToShellMethod | ShellToUiEvent;
