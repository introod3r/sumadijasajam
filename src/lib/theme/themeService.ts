import { supabase } from "@/integrations/supabase/client";
import { SiteThemeSettings, DEFAULT_THEME_SETTINGS } from "./types";

const THEME_STORAGE_KEY = "sumadija_theme_settings_v1";
const ADMIN_SETTINGS_STORAGE_KEY = "sumadija_admin_settings_v1";

export interface GlobalAdminSettings {
  siteName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  workingHours: string;
  pib: string;
  mb: string;
  delatnost: string;
  racun: string;
  metaDesc: string;
  gaCode: string;
  pixelCode: string;
  webhookUrl: string;
  maintenanceMode: boolean;
  updatedAt?: string;
}

export const DEFAULT_ADMIN_SETTINGS: GlobalAdminSettings = {
  siteName: "Šumadija sajam Kragujevac",
  contactEmail: "info@sumadijasajam.rs",
  contactPhone: "+381 34 503 500",
  address: "Save Kovačevića bb, 34000 Kragujevac",
  workingHours: "Ponedeljak – petak, 08:00 – 16:00",
  pib: "103822112",
  mb: "20026316",
  delatnost: "8230",
  racun: "160-143000-88",
  metaDesc: "Šumadija sajam Kragujevac - Sajamski i kongresni centar centralne Srbije.",
  gaCode: "",
  pixelCode: "",
  webhookUrl: "",
  maintenanceMode: false,
};

function mergeThemeSettings(parsed: Partial<SiteThemeSettings>): SiteThemeSettings {
  return {
    ...DEFAULT_THEME_SETTINGS,
    ...parsed,
    branding: { ...DEFAULT_THEME_SETTINGS.branding, ...(parsed.branding || {}) },
    colors: { ...DEFAULT_THEME_SETTINGS.colors, ...(parsed.colors || {}) },
    typography: { ...DEFAULT_THEME_SETTINGS.typography, ...(parsed.typography || {}) },
    layout: { ...DEFAULT_THEME_SETTINGS.layout, ...(parsed.layout || {}) },
    header: { ...DEFAULT_THEME_SETTINGS.header, ...(parsed.header || {}) },
    footer: { ...DEFAULT_THEME_SETTINGS.footer, ...(parsed.footer || {}) },
    templates: { ...DEFAULT_THEME_SETTINGS.templates, ...(parsed.templates || {}) },
    customCode: { ...DEFAULT_THEME_SETTINGS.customCode, ...(parsed.customCode || {}) },
  };
}

/**
 * Loads the active theme settings from Supabase site_settings (with localStorage cache/fallback)
 */
export async function getThemeSettings(): Promise<SiteThemeSettings> {
  // 1. Try Supabase site_settings first so changes sync across browsers/admins
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "theme_customizer")
      .maybeSingle();

    if (!error && data?.value) {
      const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
      const merged = mergeThemeSettings(parsed);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
      }
      return merged;
    }
  } catch (err) {
    console.warn("Supabase site_settings load fallback:", err);
  }

  // 2. Fallback to LocalStorage cache
  if (typeof window !== "undefined") {
    try {
      const cached = localStorage.getItem(THEME_STORAGE_KEY);
      if (cached) {
        return mergeThemeSettings(JSON.parse(cached));
      }
    } catch {
      // ignore
    }
  }

  return DEFAULT_THEME_SETTINGS;
}

/**
 * Persists theme settings to Supabase site_settings and LocalStorage
 */
export async function saveThemeSettings(
  settings: SiteThemeSettings
): Promise<{ syncedToDb: boolean; error: Error | null }> {
  const payload = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(payload));
      applyThemeCssVariables(payload);
    } catch (e) {
      console.error("Error saving theme to storage:", e);
    }
  }

  try {
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "theme_customizer",
        value: payload as any,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) {
      console.warn("Supabase theme upsert error (saved locally):", error);
      return { syncedToDb: false, error: new Error(error.message) };
    }
    return { syncedToDb: true, error: null };
  } catch (err: any) {
    console.warn("Supabase theme network error (saved locally):", err);
    return { syncedToDb: false, error: err };
  }
}

/**
 * Loads global admin/business/SEO settings from Supabase site_settings (with localStorage fallback)
 */
export async function getAdminSettings(): Promise<{
  settings: GlobalAdminSettings;
  fromDb: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "admin_settings")
      .maybeSingle();

    if (!error) {
      if (data?.value) {
        const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
        const merged = { ...DEFAULT_ADMIN_SETTINGS, ...parsed };
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // ignore
          }
        }
        return { settings: merged, fromDb: true };
      }
      return { settings: DEFAULT_ADMIN_SETTINGS, fromDb: true };
    }
  } catch (err) {
    console.warn("Supabase admin_settings load fallback:", err);
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
      if (raw) {
        return { settings: { ...DEFAULT_ADMIN_SETTINGS, ...JSON.parse(raw) }, fromDb: false };
      }
    } catch {
      // ignore
    }
  }

  return { settings: DEFAULT_ADMIN_SETTINGS, fromDb: false };
}

/**
 * Saves global admin settings to Supabase site_settings and mirrors shared branding fields into theme_customizer
 */
export async function saveAdminSettings(
  settings: GlobalAdminSettings
): Promise<{ syncedToDb: boolean; error: Error | null }> {
  const payload: GlobalAdminSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error("Error saving admin settings locally:", e);
    }
  }

  try {
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: "admin_settings",
        value: payload as any,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (error) {
      return { syncedToDb: false, error: new Error(error.message) };
    }

    // Keep overlapping branding siteName / description aligned with theme_customizer if present
    const { data: existingTheme } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "theme_customizer")
      .maybeSingle();

    if (existingTheme?.value) {
      const currentTheme = mergeThemeSettings(
        typeof existingTheme.value === "string" ? JSON.parse(existingTheme.value) : existingTheme.value
      );
      const updatedTheme: SiteThemeSettings = {
        ...currentTheme,
        branding: {
          ...currentTheme.branding,
          siteName: payload.siteName || currentTheme.branding.siteName,
        },
        updatedAt: new Date().toISOString(),
      };
      await supabase.from("site_settings").upsert(
        {
          key: "theme_customizer",
          value: updatedTheme as any,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }

    return { syncedToDb: true, error: null };
  } catch (err: any) {
    return { syncedToDb: false, error: err };
  }
}

/**
 * Dynamically injects CSS variables into the target DOM Document
 * Does NOT override CMS admin dashboard styling when in /admin
 */
export function applyThemeCssVariables(
  settings: SiteThemeSettings,
  targetDoc: Document = typeof document !== "undefined" ? document : (null as any)
): void {
  if (!targetDoc || !targetDoc.documentElement) return;

  let isInsideIframe = false;
  try {
    if (typeof window !== "undefined" && targetDoc.defaultView) {
      isInsideIframe = targetDoc.defaultView !== window.top;
    }
  } catch {
    isInsideIframe = false;
  }

  let pathname = "";
  try {
    pathname = targetDoc.location?.pathname || "";
  } catch {
    pathname = "";
  }

  const isPublicFrontend = !pathname.startsWith("/admin") || isInsideIframe;
  const root = targetDoc.documentElement;

  if (settings.colors && isPublicFrontend) {
    if (settings.colors.primary) {
      root.style.setProperty("--theme-primary", settings.colors.primary);
      root.style.setProperty("--primary-hex", settings.colors.primary);
    }
    if (settings.colors.accent) {
      root.style.setProperty("--theme-accent", settings.colors.accent);
      root.style.setProperty("--accent-hex", settings.colors.accent);
    }
    if (settings.colors.gold) {
      root.style.setProperty("--theme-gold", settings.colors.gold);
    }
    if (settings.colors.headerBg) {
      root.style.setProperty("--theme-header-bg", settings.colors.headerBg);
    }
    if (settings.colors.footerBg) {
      root.style.setProperty("--theme-footer-bg", settings.colors.footerBg);
    }
    if (settings.colors.heroOverlayOpacity !== undefined) {
      root.style.setProperty("--theme-hero-opacity", `${settings.colors.heroOverlayOpacity / 100}`);
    }
  }

  if (settings.layout?.borderRadius && isPublicFrontend) {
    root.style.setProperty("--radius", settings.layout.borderRadius);
  }

  if (settings.layout?.containerMaxWidth && isPublicFrontend) {
    root.style.setProperty("--theme-container-max-w", settings.layout.containerMaxWidth);
  }

  if (settings.typography && isPublicFrontend) {
    const { displayFont, sansFont } = settings.typography;
    if (displayFont) {
      root.style.setProperty("--theme-font-display", `"${displayFont}", sans-serif`);
    }
    if (sansFont) {
      root.style.setProperty("--theme-font-sans", `"${sansFont}", sans-serif`);
    }
  }

  if (isPublicFrontend) {
    let styleTag = targetDoc.getElementById("cms-custom-theme-styles") as HTMLStyleElement | null;
    if (!styleTag) {
      styleTag = targetDoc.createElement("style");
      styleTag.id = "cms-custom-theme-styles";
      targetDoc.head.appendChild(styleTag);
    }

    const customCss = settings.customCode?.customCss || "";
    styleTag.textContent = `
      :root {
        --radius: ${settings.layout?.borderRadius || "4px"};
      }
      ${settings.colors?.primary ? `
        header.bg-primary, footer.bg-primary { background-color: ${settings.colors.primary} !important; }
        .text-primary { color: ${settings.colors.primary} !important; }
        .border-primary { border-color: ${settings.colors.primary} !important; }
      ` : ""}
      ${settings.colors?.accent ? `
        .bg-accent { background-color: ${settings.colors.accent} !important; }
        .text-accent { color: ${settings.colors.accent} !important; }
        .border-accent { border-color: ${settings.colors.accent} !important; }
      ` : ""}
      ${settings.colors?.headerBg ? `
        header.bg-primary { background-color: ${settings.colors.headerBg} !important; }
      ` : ""}
      ${settings.colors?.footerBg ? `
        footer.bg-primary { background-color: ${settings.colors.footerBg} !important; }
      ` : ""}
      ${settings.typography?.displayFont ? `
        h1, h2, h3, h4, h5, h6, .font-display { font-family: "${settings.typography.displayFont}", sans-serif !important; }
      ` : ""}
      ${settings.typography?.sansFont ? `
        .font-sans, body { font-family: "${settings.typography.sansFont}", sans-serif !important; }
      ` : ""}
      ${customCss}
    `;
  } else {
    // Ensure public custom theme styles never leak onto the /admin CMS UI during SPA navigation
    const existingStyle = targetDoc.getElementById("cms-custom-theme-styles");
    if (existingStyle) existingStyle.remove();
    root.style.removeProperty("--theme-primary");
    root.style.removeProperty("--primary-hex");
    root.style.removeProperty("--theme-accent");
    root.style.removeProperty("--accent-hex");
    root.style.removeProperty("--theme-gold");
    root.style.removeProperty("--theme-header-bg");
    root.style.removeProperty("--theme-footer-bg");
    root.style.removeProperty("--theme-hero-opacity");
    root.style.removeProperty("--radius");
    root.style.removeProperty("--theme-container-max-w");
    root.style.removeProperty("--theme-font-display");
    root.style.removeProperty("--theme-font-sans");
  }
}
