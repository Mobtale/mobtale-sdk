import type { ApiBaseUrls } from "../types/api-base-urls.js";

// The servers in the OpenAPI spec. A build can point elsewhere with
// VITE_MOBTALE_SANDBOX_API_URL and VITE_MOBTALE_LIVE_API_URL.
export const defaultApiBaseUrls: ApiBaseUrls = {
  sandbox: "https://api.dev.mobtale.com",
  live: "https://api.mobtale.com",
};
