import type { ClientOptions } from "@mobtale/api-client";
import type { ApiBaseUrls } from "./api-base-urls.js";
import type { GigUiCopy } from "./gig-ui-copy.js";
import type { GigUiSettings } from "./gig-ui-settings.js";
import type { ShellPort } from "./shell-port.js";

export type StartGigUiOptions = {
  shell: ShellPort;
  settings: GigUiSettings;
  copy: GigUiCopy;
  apiBaseUrls: ApiBaseUrls;
  sdkVersion: string;
  fetch?: ClientOptions["fetch"];
};
