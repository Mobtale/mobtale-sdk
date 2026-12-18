import { expect, it } from "vitest";
import { defaultTheme } from "./default-theme.js";
import { themeVariables } from "./theme-variables.js";

it("uses the partner's colours, font and radius", () => {
  expect(
    themeVariables(
      {
        mode: "light",
        primaryColor: "#FF6600",
        backgroundColor: "#FAFAFA",
        textColor: "#101010",
        fontFamily: "Inter, sans-serif",
        cornerRadiusPx: 4,
      },
      false,
    ),
  ).toEqual({
    "--mt-primary": "#FF6600",
    "--mt-background": "#FAFAFA",
    "--mt-text": "#101010",
    "--mt-font": "Inter, sans-serif",
    "--mt-radius": "4px",
  });
});

it.each([
  ["light", false, defaultTheme.light.backgroundColor],
  ["light", true, defaultTheme.light.backgroundColor],
  ["dark", false, defaultTheme.dark.backgroundColor],
  ["system", true, defaultTheme.dark.backgroundColor],
  ["system", false, defaultTheme.light.backgroundColor],
] as const)("mode %s with prefersDark %s uses the matching defaults", (mode, prefersDark, background) => {
  expect(themeVariables({ mode }, prefersDark)["--mt-background"]).toBe(background);
});

it("falls back for values that are not safe CSS", () => {
  const variables = themeVariables(
    { mode: "light", primaryColor: "red;}", cornerRadiusPx: -2, fontFamily: "x;y" },
    false,
  );
  expect(variables["--mt-primary"]).toBe(defaultTheme.light.primaryColor);
  expect(variables["--mt-radius"]).toBe(`${defaultTheme.cornerRadiusPx}px`);
  expect(variables["--mt-font"]).toBe(defaultTheme.fontFamily);
});
