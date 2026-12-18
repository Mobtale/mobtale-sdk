/// <reference types="vite/client" />

declare const __MOBTALE_SDK_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_MOBTALE_SANDBOX_API_URL?: string;
  readonly VITE_MOBTALE_LIVE_API_URL?: string;
}
