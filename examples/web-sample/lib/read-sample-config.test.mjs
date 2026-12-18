import { describe, expect, it } from "vitest";
import { readSampleConfig } from "./read-sample-config.mjs";

const required = { MOBTALE_API_SECRET: "sk_test", MOBTALE_PLACEMENT_ID: "plc_1" };

describe("readSampleConfig", () => {
  it("uses sandbox defaults when only the secret and placement are set", () => {
    const result = readSampleConfig(required);
    expect(result).toEqual({
      ok: true,
      config: {
        apiSecret: "sk_test",
        placementId: "plc_1",
        environment: "sandbox",
        apiBaseUrl: "https://api.dev.mobtale.com",
        gigUiUrl: undefined,
        host: "127.0.0.1",
        port: 5174,
        partnerUserRef: "sample-user-1",
        requestTimeoutMs: 8000,
      },
    });
  });

  it("takes overrides and trims a trailing slash from the API URL", () => {
    const result = readSampleConfig({
      ...required,
      MOBTALE_ENVIRONMENT: "live",
      MOBTALE_API_URL: "http://localhost:8080/",
      MOBTALE_GIG_UI_URL: "http://localhost:5173/",
      SAMPLE_PORT: "6000",
      SAMPLE_PARTNER_USER_REF: "u_42",
    });
    expect(result.ok).toBe(true);
    expect(result.config).toMatchObject({
      environment: "live",
      apiBaseUrl: "http://localhost:8080",
      gigUiUrl: "http://localhost:5173/",
      port: 6000,
      partnerUserRef: "u_42",
    });
  });

  it("lists every problem at once", () => {
    const result = readSampleConfig({
      MOBTALE_ENVIRONMENT: "prod",
      SAMPLE_PORT: "99999",
      MOBTALE_GIG_UI_URL: "ftp://x",
    });
    expect(result).toEqual({
      ok: false,
      problems: [
        "MOBTALE_API_SECRET is required",
        "MOBTALE_PLACEMENT_ID is required",
        "MOBTALE_ENVIRONMENT must be sandbox or live",
        "SAMPLE_PORT must be a port number",
        "MOBTALE_GIG_UI_URL must be an http(s) URL",
      ],
    });
  });

  it("rejects an API URL that is not http(s)", () => {
    const result = readSampleConfig({ ...required, MOBTALE_API_URL: "file:///etc" });
    expect(result).toEqual({ ok: false, problems: ["MOBTALE_API_URL must be an http(s) URL"] });
  });
});
