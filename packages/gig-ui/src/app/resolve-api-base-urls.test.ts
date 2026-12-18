import { expect, it } from "vitest";
import { resolveApiBaseUrls } from "./resolve-api-base-urls.js";

it("uses the spec's servers by default", () => {
  expect(resolveApiBaseUrls({})).toEqual({ sandbox: "https://api.dev.mobtale.com", live: "https://api.mobtale.com" });
});

it("takes a build's own https or local addresses", () => {
  expect(resolveApiBaseUrls({ sandbox: "http://localhost:8080/", live: "https://api.example.com" })).toEqual({
    sandbox: "http://localhost:8080",
    live: "https://api.example.com",
  });
});

it.each(["http://api.example.com", "not a url", "https://user@api.example.com", "https://api.example.com/?x=1", ""])(
  "ignores %s",
  (value) => {
    expect(resolveApiBaseUrls({ live: value }).live).toBe("https://api.mobtale.com");
  },
);
