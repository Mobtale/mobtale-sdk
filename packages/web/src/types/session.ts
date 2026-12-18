import type { Environment } from "./environment.js";

export type Session = {
  sessionToken: string;
  deviceId: string;
  environment: Environment;
  placementId: string;
  apiBaseUrl: string;
  gigUiUrl: string;
  refreshSessionToken?: () => Promise<string>;
};
