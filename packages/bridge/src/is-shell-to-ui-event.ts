import { shellToUiEvents, type ShellToUiEvent } from "./shell-to-ui-event.js";

export function isShellToUiEvent(name: unknown): name is ShellToUiEvent {
  return (shellToUiEvents as readonly unknown[]).includes(name);
}
