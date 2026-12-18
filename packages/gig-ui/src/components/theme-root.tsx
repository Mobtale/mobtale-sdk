import type { ComponentChildren } from "preact";
import { themeVariables } from "../theme/theme-variables.js";
import type { PartnerTheme } from "../types/partner-theme.js";

export function ThemeRoot({
  theme,
  prefersDark,
  children,
}: {
  theme: PartnerTheme;
  prefersDark: boolean;
  children: ComponentChildren;
}) {
  return (
    <div class="mt-root" style={themeVariables(theme, prefersDark)}>
      {children}
    </div>
  );
}
