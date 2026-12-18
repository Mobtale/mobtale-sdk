import type { Environment } from "../types/environment.js";

// The Gig UI's hosting domain is still an open question in CLAUDE.md; the API
// hosts are the servers in the OpenAPI spec.
export const defaultGigUiUrls: Record<Environment, string> = {
  sandbox: "https://gigs.dev.mobtale.com/",
  live: "https://gigs.mobtale.com/",
};

export const defaultApiBaseUrls: Record<Environment, string> = {
  sandbox: "https://api.dev.mobtale.com",
  live: "https://api.mobtale.com",
};
