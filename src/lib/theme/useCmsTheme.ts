import { useEffect, useState, useCallback } from "react";

export type CmsTheme = "light" | "dark";

const CMS_THEME_KEY = "cms_theme";
const LEGACY_BUILDER_THEME_KEY = "visual_builder_theme";

function readStoredCmsTheme(defaultTheme: CmsTheme): CmsTheme {
  if (typeof window === "undefined") return defaultTheme;
  try {
    const saved = localStorage.getItem(CMS_THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    const legacy = localStorage.getItem(LEGACY_BUILDER_THEME_KEY);
    if (legacy === "light" || legacy === "dark") return legacy;
  } catch {
    // ignore storage errors
  }
  return defaultTheme;
}

/**
 * Shared light/dark theme hook for `/admin/*` CMS and standalone `/builder/*` tabs.
 * Scopes `.vb-dark` on `<html>` only while mounted so the public frontend is untouched,
 * and syncs changes across open browser tabs via the `storage` event.
 */
export function useCmsTheme(defaultTheme: CmsTheme = "dark") {
  const [theme, setThemeState] = useState<CmsTheme>(() => defaultTheme);

  // Hydrate saved preference after mount to prevent SSR hydration mismatch
  useEffect(() => {
    setThemeState(readStoredCmsTheme(defaultTheme));
  }, [defaultTheme]);

  // Apply/remove `.vb-dark` on <html> while mounted inside CMS or Visual Builder
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("vb-dark");
    else root.classList.remove("vb-dark");
    return () => {
      root.classList.remove("vb-dark");
    };
  }, [theme]);

  // Sync theme live across multiple CMS & Visual Builder browser tabs
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === CMS_THEME_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        setThemeState(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((next: CmsTheme) => {
    setThemeState(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CMS_THEME_KEY, next);
        localStorage.setItem(LEGACY_BUILDER_THEME_KEY, next);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: CmsTheme = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(CMS_THEME_KEY, next);
          localStorage.setItem(LEGACY_BUILDER_THEME_KEY, next);
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  }, []);

  return {
    theme,
    isDarkMode: theme === "dark",
    setTheme,
    toggleTheme,
  };
}
