import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouterState } from "@tanstack/react-router";
import { SiteThemeSettings, DEFAULT_THEME_SETTINGS } from "./types";
import { getThemeSettings, saveThemeSettings, applyThemeCssVariables } from "./themeService";
import { toast } from "sonner";

interface ThemeContextType {
  theme: SiteThemeSettings;
  setTheme: React.Dispatch<React.SetStateAction<SiteThemeSettings>>;
  updateTheme: <K extends keyof SiteThemeSettings>(section: K, values: Partial<SiteThemeSettings[K]>) => void;
  resetTheme: () => void;
  saveTheme: () => Promise<boolean>;
  isSaving: boolean;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<SiteThemeSettings>(DEFAULT_THEME_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Re-apply or clear custom theme styles whenever navigating between public site and /admin
  useEffect(() => {
    if (!isLoading) {
      applyThemeCssVariables(theme);
    }
  }, [pathname, theme, isLoading]);

  // Load theme on startup
  useEffect(() => {
    let isMounted = true;
    async function init() {
      try {
        const loaded = await getThemeSettings();
        if (isMounted) {
          setTheme(loaded);
          applyThemeCssVariables(loaded);
          setIsLoading(false);
        }
      } catch (e) {
        console.error("Failed to load theme:", e);
        if (isMounted) setIsLoading(false);
      }
    }
    init();
    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for realtime preview updates across iframes and parent window
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "CMS_THEME_LIVE_UPDATE" && event.data.theme) {
        const updated = event.data.theme as SiteThemeSettings;
        setTheme(updated);
        applyThemeCssVariables(updated);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Dynamically update favicon in the browser tab
  useEffect(() => {
    if (typeof document === "undefined") return;
    const faviconUrl = theme.branding?.faviconUrl;
    if (faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.getElementsByTagName("head")[0].appendChild(link);
      }
      link.href = faviconUrl;
    }
  }, [theme.branding?.faviconUrl]);

  // Update a specific section of the theme (e.g. branding, colors, typography)
  const updateTheme = useCallback(<K extends keyof SiteThemeSettings>(
    section: K, 
    values: Partial<SiteThemeSettings[K]>
  ) => {
    setTheme((prev) => {
      const updated = {
        ...prev,
        [section]: {
          ...(prev[section] as any),
          ...values,
        },
      };

      // Broadcast to iframe preview and public pages
      if (typeof window !== "undefined") {
        window.postMessage({ type: "CMS_THEME_LIVE_UPDATE", theme: updated }, "*");
      }

      applyThemeCssVariables(updated);
      return updated;
    });
  }, []);

  // Reset to system defaults
  const resetTheme = useCallback(() => {
    setTheme(DEFAULT_THEME_SETTINGS);
    applyThemeCssVariables(DEFAULT_THEME_SETTINGS);
    if (typeof window !== "undefined") {
      window.postMessage({ type: "CMS_THEME_LIVE_UPDATE", theme: DEFAULT_THEME_SETTINGS }, "*");
    }
    toast.info("Tema je vraćena na podrazumevane vrednosti.");
  }, []);

  // Save changes to database and storage
  const saveTheme = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    const { error } = await saveThemeSettings(theme);
    setIsSaving(false);

    if (error) {
      toast.error("Greška pri čuvanju teme: " + error.message);
      return false;
    } else {
      toast.success("Izgled sajta je uspešno ažuriran i objavljen!", {
        description: "Sve izmene boja, tipografije, logotipa i šablona su sačuvane na javnom sajtu.",
      });
      return true;
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        updateTheme,
        resetTheme,
        saveTheme,
        isSaving,
        isLoading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeSettings() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      theme: DEFAULT_THEME_SETTINGS,
      setTheme: () => {},
      updateTheme: () => {},
      resetTheme: () => {},
      saveTheme: async () => false,
      isSaving: false,
      isLoading: false,
    };
  }
  return context;
}
