import { createApiClient } from "@mobtale/api-client";
import { parseSessionPayload } from "@mobtale/bridge";
import { EventQueue } from "../events/event-queue.js";
import { readPartnerLook } from "../shell/read-partner-look.js";
import { readPartnerLookFromShell } from "../shell/read-partner-look-from-shell.js";
import { refreshSessionThroughShell } from "../shell/refresh-session-through-shell.js";
import type { PartnerTheme } from "../types/partner-theme.js";
import type { StartGigUiOptions } from "../types/start-gig-ui-options.js";
import type { StartedGigUi } from "../types/started-gig-ui.js";
import { GigUiController } from "./gig-ui-controller.js";
import { StartGigUiError } from "./start-gig-ui-error.js";

const fallbackTheme: PartnerTheme = { mode: "system" };

// The session comes from the shell; which API host it is sent to is decided here,
// from its environment, so a shell cannot redirect the token. An expired token is
// renewed through the shell, once per expiry, and the call sent again.
export async function startGigUi(options: StartGigUiOptions): Promise<StartedGigUi> {
  const session = parseSessionPayload(await options.shell.request("getSession"));
  if (!session) throw new StartGigUiError("the shell sent no usable session");
  let sessionToken = session.sessionToken;
  const api = createApiClient({
    baseUrl: options.apiBaseUrls[session.environment],
    sdkVersion: options.sdkVersion,
    platform: session.platform,
    deviceId: session.deviceId,
    getSessionToken: () => sessionToken,
    refreshSessionToken: async () => {
      sessionToken = await refreshSessionThroughShell(options.shell, options.settings.sessionRefreshTimeoutMs);
      return sessionToken;
    },
    ...(options.fetch ? { fetch: options.fetch } : {}),
  });
  // The shell's cached config first, then the API; without either the zone still
  // works, in the default look and words.
  const look =
    (await readPartnerLookFromShell(options.shell, options.settings.shellConfigTimeoutMs)) ??
    readPartnerLook(await api.getPartnerConfig().catch(() => undefined));
  const events = new EventQueue({
    send: (batch) => api.sendEvents(batch),
    sendOnExit: (batch) => api.sendEventsOnExit(batch),
    settings: options.settings,
  });
  const controller = new GigUiController({
    api,
    shell: options.shell,
    events,
    settings: options.settings,
    placementId: session.placementId,
  });
  return {
    controller,
    events,
    theme: look?.theme ?? fallbackTheme,
    creditName: look?.creditName || options.copy.creditNameFallback,
  };
}
