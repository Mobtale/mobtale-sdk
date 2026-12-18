import type { LoaderEnvironment } from "./loader-environment.js";
import type { LoaderSettings } from "./loader-settings.js";

export type MicrogigSdkOptions = {
  environment: LoaderEnvironment | undefined;
  settings: LoaderSettings;
  sdkVersion: string;
};
