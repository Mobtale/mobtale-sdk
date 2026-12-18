import type { PartnerLook } from "../types/partner-look.js";
import type { PartnerTheme } from "../types/partner-theme.js";

const themeModes: readonly unknown[] = ["light", "dark", "system"];

// Takes only the theme and credit name from a partner config, whether the API or the
// shell sent it, and only fields of the right type; colours and fonts are checked again
// when they are applied.
export function readPartnerLook(config: unknown): PartnerLook | undefined {
  if (!isRecord(config) || !isRecord(config.theme) || !isRecord(config.credit)) return undefined;
  const { theme, credit } = config;
  if (!themeModes.includes(theme.mode) || typeof credit.name !== "string") return undefined;
  const look: PartnerTheme = { mode: theme.mode as PartnerTheme["mode"] };
  if (typeof theme.primaryColor === "string") look.primaryColor = theme.primaryColor;
  if (typeof theme.backgroundColor === "string") look.backgroundColor = theme.backgroundColor;
  if (typeof theme.textColor === "string") look.textColor = theme.textColor;
  if (typeof theme.fontFamily === "string") look.fontFamily = theme.fontFamily;
  if (typeof theme.cornerRadiusPx === "number") look.cornerRadiusPx = theme.cornerRadiusPx;
  return { theme: look, creditName: credit.name };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
