// What the shell hands the hosted UI for `getSession`. The UI picks the API host
// from `environment` itself, so a shell can never send the token somewhere else.
export type SessionPayload = {
  sessionToken: string;
  deviceId: string;
  platform: "android" | "ios" | "web";
  environment: "sandbox" | "live";
  placementId: string;
};
