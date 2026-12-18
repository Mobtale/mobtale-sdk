export type ThemeDefaults = {
  light: ThemeColors;
  dark: ThemeColors;
  fontFamily: string;
  cornerRadiusPx: number;
};

type ThemeColors = { primaryColor: string; backgroundColor: string; textColor: string };
