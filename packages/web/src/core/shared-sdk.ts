import { createBrowserEnvironment } from "../browser/create-browser-environment.js";
import { defaultLoaderSettings } from "../settings/default-loader-settings.js";
import { sdkVersion } from "../settings/sdk-version.js";
import { MicrogigSdk } from "./microgig-sdk.js";

let shared: MicrogigSdk | undefined;

// Created on first use, so importing the loader never touches the page.
export function sharedSdk(): MicrogigSdk {
  shared ??= new MicrogigSdk({
    environment: typeof window === "undefined" ? undefined : createBrowserEnvironment(window),
    settings: defaultLoaderSettings,
    sdkVersion,
  });
  return shared;
}
