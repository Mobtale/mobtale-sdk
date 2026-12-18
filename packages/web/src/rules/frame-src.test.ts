import { expect, it } from "vitest";
import { frameSrc } from "./frame-src.js";

it("adds the host page's origin", () => {
  expect(frameSrc("https://gigs.mobtale.com/", "https://partner.example.com")).toBe(
    "https://gigs.mobtale.com/?shellOrigin=https%3A%2F%2Fpartner.example.com",
  );
});

it("keeps the url's own path and replaces any origin already there", () => {
  expect(frameSrc("http://localhost:5173/index.html?shellOrigin=x", "http://localhost:3000")).toBe(
    "http://localhost:5173/index.html?shellOrigin=http%3A%2F%2Flocalhost%3A3000",
  );
});
