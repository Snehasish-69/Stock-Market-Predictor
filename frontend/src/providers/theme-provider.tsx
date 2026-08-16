"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getSettings, updateSettings } from "@/lib/settings";
import { getAccessToken } from "@/lib/api";

export type Theme = "dark" | "light";

const THEME_KEY = "alphamind-theme";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  isLoading: true,
});

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY) as Theme | null;
    if (stored === "light" || stored === "dark") {
      setThemeState(stored);
      applyTheme(stored);
    }

    const token = getAccessToken();
    if (token) {
      getSettings()
        .then((s) => {
          const t = s.theme === "light" ? "light" : "dark";
          setThemeState(t);
          applyTheme(t);
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    applyTheme(next);
    if (getAccessToken()) {
      updateSettings({ theme: next }).catch(() => {});
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
