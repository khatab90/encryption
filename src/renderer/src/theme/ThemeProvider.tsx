import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

interface ThemeContextValue {
  isDark: boolean;
  toggle: () => void;
}

const STORAGE_KEY = "chacha20.theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark";
  } catch {
    return false;
  }
}

/**
 * Owns light/dark mode. The `dark` class is placed on <html> so that dialogs and
 * sheets rendered in portals pick up the theme as well as the main window.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      /* storage unavailable: the choice simply is not remembered */
    }
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((v) => !v), []);
  const value = useMemo(() => ({ isDark, toggle }), [isDark, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
