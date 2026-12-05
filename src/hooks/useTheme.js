import { useState, useEffect, useCallback } from "react";
import { THEMES, STORAGE_KEYS } from "../constants";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === THEMES.LIGHT.id || saved === THEMES.DARK.id) {
      return saved;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return THEMES.DARK.id;
    }
  } catch {
    // Fallback to Daylight Paper
  }
  return THEMES.LIGHT.id;
}

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = useCallback((nextTheme) => {
    const valid =
      nextTheme === THEMES.DARK.id ? THEMES.DARK.id : THEMES.LIGHT.id;
    setThemeState(valid);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, valid);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next =
        prev === THEMES.DARK.id ? THEMES.LIGHT.id : THEMES.DARK.id;
      try {
        localStorage.setItem(STORAGE_KEYS.THEME, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        "content",
        theme === THEMES.DARK.id
          ? THEMES.DARK.themeColor
          : THEMES.LIGHT.themeColor
      );
    }
  }, [theme]);

  return {
    theme,
    isDark: theme === THEMES.DARK.id,
    setTheme,
    toggleTheme,
    themes: Object.values(THEMES),
  };
}

export default useTheme;
