import type { Environment } from "./environment.js";

export type InitOptions = {
  placementId: string;
  // From POST /v1/sdk/sessions on the partner's backend, never the partner's API secret.
  sessionToken: string;
  environment: Environment;
  // Called when the session expires; resolve with a fresh token from the partner's backend.
  refreshSessionToken?: () => Promise<string>;
  // For local development only; https, or http on localhost.
  gigUiUrl?: string;
  apiBaseUrl?: string;
};
