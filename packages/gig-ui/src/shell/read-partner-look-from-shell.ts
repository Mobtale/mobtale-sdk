import type { PartnerLook } from "../types/partner-look.js";
import type { ShellPort } from "../types/shell-port.js";
import { readPartnerLook } from "./read-partner-look.js";

// A shell that keeps the partner config answers from its cache; one that can't, or an
// older one, leaves the Gig UI to read the config itself.
export async function readPartnerLookFromShell(shell: ShellPort, timeoutMs: number): Promise<PartnerLook | undefined> {
  const payload = await shell.request("getConfig", {}, timeoutMs).catch(() => undefined);
  return payload ? readPartnerLook(payload["config"]) : undefined;
}
