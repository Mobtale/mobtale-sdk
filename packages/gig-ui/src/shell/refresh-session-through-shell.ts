import type { ShellPort } from "../types/shell-port.js";
import { readRefreshedSessionToken } from "./read-refreshed-session-token.js";

// Asks the loader, which asks the partner's backend. Rejects when no fresh token comes back.
export async function refreshSessionThroughShell(shell: ShellPort, timeoutMs: number): Promise<string> {
  const token = readRefreshedSessionToken(await shell.request("refreshSession", {}, timeoutMs));
  if (!token) throw new Error("the shell sent no fresh session token");
  return token;
}
