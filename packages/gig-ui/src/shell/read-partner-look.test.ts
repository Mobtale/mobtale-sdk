import { expect, it } from "vitest";
import { readPartnerLook } from "./read-partner-look.js";

it("takes the theme and credit name", () => {
  const config = {
    partnerId: "pub_1",
    credit: { name: "Coins", valuePaise: 100 },
    theme: { mode: "dark", primaryColor: "#123456", cornerRadiusPx: 8, fontFamily: "Inter" },
  };
  expect(readPartnerLook(config)).toEqual({
    theme: { mode: "dark", primaryColor: "#123456", cornerRadiusPx: 8, fontFamily: "Inter" },
    creditName: "Coins",
  });
});

it("drops theme fields of the wrong type and anything it does not know", () => {
  const config = { credit: { name: "Coins" }, theme: { mode: "light", primaryColor: 7, extra: "x" } };
  expect(readPartnerLook(config)).toEqual({ theme: { mode: "light" }, creditName: "Coins" });
});

it.each([
  [undefined],
  [[]],
  [{ credit: { name: "Coins" } }],
  [{ credit: { name: "Coins" }, theme: { mode: "neon" } }],
  [{ credit: { name: 3 }, theme: { mode: "dark" } }],
  [{ credit: "Coins", theme: { mode: "dark" } }],
])("finds nothing usable in %j", (config) => {
  expect(readPartnerLook(config)).toBeUndefined();
});
