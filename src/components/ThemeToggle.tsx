import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "ai-cost-infographic:theme";

function initialTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    // localStorage can be absent or throw on access in sandboxed contexts.
    return null;
  }
}

/**
 * Light/dark toggle. When set, stamps `data-theme` on <html> so the CSS theme
 * tokens switch; when never set, the page follows the OS via prefers-color-scheme.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme) {
      root.setAttribute("data-theme", theme);
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        /* ignore */
      }
    } else {
      root.removeAttribute("data-theme");
    }
  }, [theme]);

  // Resolve what the current effective theme is, to show the opposite as the action.
  const isDark =
    theme === "dark" ||
    (theme === null &&
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={isDark ? "Switch to light" : "Switch to dark"}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
    </button>
  );
}
