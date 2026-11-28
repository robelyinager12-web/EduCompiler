import { createContext } from "react";

export const themes = [
  "light",
  "default",
  "evergreen",
  "carnival",
  "ethiopia",
  "midnight",
  "sunset",
  "golden",
  "navy",
  "facebook",
  "telegram",
  "tiktok",
  "stake",
  "safari",
] as const;

export type Theme = (typeof themes)[number];

export type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

export function isDarkTheme(theme: Theme) {
  return ["midnight", "tiktok", "stake"].includes(theme);
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
