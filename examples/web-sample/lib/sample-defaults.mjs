// Defaults for running the sample on a developer's machine. Every value can be
// replaced with the environment variable named next to it in read-sample-config.mjs.
export const sampleDefaults = {
  environment: "sandbox",
  apiBaseUrls: {
    sandbox: "https://api.dev.mobtale.com",
    live: "https://api.mobtale.com",
  },
  host: "127.0.0.1",
  port: 5174,
  partnerUserRef: "sample-user-1",
  requestTimeoutMs: 8_000,
};
