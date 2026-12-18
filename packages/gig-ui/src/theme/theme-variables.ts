import type { PartnerTheme } from "../types/partner-theme.js";
import type { ThemeVariables } from "../types/theme-variables.js";
import { defaultTheme } from "./default-theme.js";
import { isHexColor } from "./is-hex-color.js";
import { safeFontFamily } from "./safe-font-family.js";

export function themeVariables(theme: PartnerTheme, prefersDark: boolean): ThemeVariables {
  const isDark = theme.mode === "dark" || (theme.mode === "system" && prefersDark);
  const colors = isDark ? defaultTheme.dark : defaultTheme.light;
  const radiusPx =
    theme.cornerRadiusPx !== undefined && Number.isInteger(theme.cornerRadiusPx) && theme.cornerRadiusPx >= 0
      ? theme.cornerRadiusPx
      : defaultTheme.cornerRadiusPx;
  return {
    "--mt-primary": isHexColor(theme.primaryColor) ? theme.primaryColor : colors.primaryColor,
    "--mt-background": isHexColor(theme.backgroundColor) ? theme.backgroundColor : colors.backgroundColor,
    "--mt-text": isHexColor(theme.textColor) ? theme.textColor : colors.textColor,
    "--mt-font": safeFontFamily(theme.fontFamily, defaultTheme.fontFamily),
    "--mt-radius": `${radiusPx}px`,
  };
}
