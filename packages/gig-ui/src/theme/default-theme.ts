import type { ThemeDefaults } from "../types/theme-defaults.js";

export const defaultTheme: ThemeDefaults = {
  light: { primaryColor: "#5B3DF5", backgroundColor: "#FFFFFF", textColor: "#16161D" },
  dark: { primaryColor: "#8C7BFF", backgroundColor: "#16161D", textColor: "#F4F4F8" },
  fontFamily: "system-ui, -apple-system, Roboto, sans-serif",
  cornerRadiusPx: 12,
};
