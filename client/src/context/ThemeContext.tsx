import { useEffect, useState, type ReactNode } from "react";
import {
  isDarkTheme,
  ThemeContext,
  themes,
  type Theme,
} from "./theme-context";

const STORAGE_KEY = "educompiler-theme";

const themeColors: Record<Theme, { background: string; surface: string; text: string; muted: string; accent: string }> = {
  light: { background: "#f8fafc", surface: "#ffffff", text: "#0f172a", muted: "#64748b", accent: "#2563eb" },
  default: { background: "#f8fafc", surface: "#ffffff", text: "#0f172a", muted: "#64748b", accent: "#4f46e5" },
  evergreen: { background: "#f2f8f2", surface: "#ffffff", text: "#14291d", muted: "#557161", accent: "#16803c" },
  carnival: { background: "#fff5fb", surface: "#ffffff", text: "#35152e", muted: "#80536f", accent: "#c02676" },
  ethiopia: { background: "#fffaf0", surface: "#ffffff", text: "#26351b", muted: "#6d7050", accent: "#16803c" },
  midnight: { background: "#090e1a", surface: "#111827", text: "#f1f5f9", muted: "#94a3b8", accent: "#6366f1" },
  sunset: { background: "#fff7ed", surface: "#ffffff", text: "#3b1d12", muted: "#805b4d", accent: "#c2410c" },
  golden: { background: "#fffbeb", surface: "#ffffff", text: "#3b2b0d", muted: "#78643b", accent: "#a16207" },
  navy: { background: "#eff6ff", surface: "#ffffff", text: "#172554", muted: "#526588", accent: "#1d4ed8" },
  facebook: { background: "#f1f5fb", surface: "#ffffff", text: "#172b4d", muted: "#52627a", accent: "#1877d2" },
  telegram: { background: "#effaff", surface: "#ffffff", text: "#102a43", muted: "#526d82", accent: "#0077a8" },
  tiktok: { background: "#080b10", surface: "#11151c", text: "#f8fafc", muted: "#a1a1aa", accent: "#e11d48" },
  stake: { background: "#07130f", surface: "#0e1e17", text: "#f0fdf4", muted: "#86a394", accent: "#059669" },
  safari: { background: "#f8f7f2", surface: "#ffffff", text: "#25291d", muted: "#656b57", accent: "#547b35" },
};

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark") return "midnight";
  if (saved && themes.includes(saved as Theme)) return saved as Theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "midnight" : "default";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    const colors = themeColors[theme];
    root.dataset.theme = theme;
    root.classList.toggle("dark", isDarkTheme(theme));
    root.style.setProperty("--theme-background", colors.background);
    root.style.setProperty("--theme-surface", colors.surface);
    root.style.setProperty("--theme-text", colors.text);
    root.style.setProperty("--theme-muted", colors.muted);
    root.style.setProperty("--theme-accent", colors.accent);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((current) => (isDarkTheme(current) ? "light" : "midnight"));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
