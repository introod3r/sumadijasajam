export type ThemeColorPreset = 
  | "sumadija-classic"
  | "royal-navy"
  | "emerald-prestige"
  | "crimson-energy"
  | "modern-slate"
  | "custom";

export type TypographyPreset = 
  | "urbanist-epilogue"
  | "outfit-inter"
  | "plus-jakarta-sora"
  | "montserrat-dm"
  | "cinzel-inter";

export type LogoDisplayMode = "image_only" | "text_only" | "icon_and_text";

export interface ThemeBranding {
  logoMode: LogoDisplayMode; // "image_only" | "text_only" | "icon_and_text"
  logoUrl?: string;          // Full logo image (image_only)
  logoDarkUrl?: string;      // Light on dark background
  logoIconUrl?: string;      // Small logo mark/icon (icon_and_text)
  logoHeight: number;        // in px
  logoWidth: number;         // in px
  faviconUrl?: string;       // Favicon URL (.png / .ico / .svg)
  siteTitle: string;
  siteTagline: string;
  showTagline: boolean;
  useTextLogo: boolean;
  brandBadgeLetter: string;
}

export interface ThemeColors {
  preset: ThemeColorPreset;
  primary: string;         // e.g. #0C2A1E
  primarySoft: string;     // e.g. #14503A
  accent: string;          // e.g. #E4761B
  gold: string;            // e.g. #C99B3B
  background: string;      // e.g. #FFFFFF
  surface: string;         // e.g. #F8F9FA
  foreground: string;      // e.g. #1E293B
  headerBg: string;        // e.g. #0C2A1E
  headerText: string;      // e.g. #FFFFFF
  footerBg: string;        // e.g. #081C14
  heroOverlayOpacity: number; // 0 to 100
}

export interface ThemeTypography {
  preset: TypographyPreset;
  displayFont: string;     // Headings font
  sansFont: string;        // Body font
  baseFontSize: "14px" | "15px" | "16px" | "17px" | "18px";
  headingsWeight: "600" | "700" | "800";
  headingLetterSpacing: "tight" | "normal" | "wide";
}

export interface ThemeLayout {
  containerMaxWidth: "1140px" | "1280px" | "1400px" | "1536px" | "100%";
  borderRadius: "0px" | "4px" | "8px" | "12px" | "16px" | "24px";
  cardShadow: "none" | "subtle" | "medium" | "glow" | "glass";
  cardBorders: boolean;
  enableAnimations: boolean;
}

export interface ThemeHeader {
  headerStyle: "sticky" | "static" | "transparent-hero";
  showTopNoticeBar: boolean;
  topNoticeText: string;
  topNoticeLink: string;
  topNoticeBg: string;
  showSearchButton: boolean;
  showLangSwitcher: boolean;
  ctaButtonEnabled: boolean;
  ctaButtonText: string;
  ctaButtonUrl: string;
}

export interface ThemeFooter {
  footerStyle: "columns-4" | "columns-3" | "minimal";
  showSocials: boolean;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  customCopyright: string;
  showNewsletter: boolean;
  showPartnersStrip: boolean;
}

export interface ThemeTemplates {
  homepage: {
    showHero: boolean;
    showUpcomingEvents: boolean;
    eventsLayout: "grid" | "carousel" | "timeline";
    showLatestNews: boolean;
    showStatsCounters: boolean;
    showPartners: boolean;
    showCtaBanner: boolean;
  };
  eventPage: {
    headerLayout: "hero-banner" | "split-card" | "clean";
    showProgramSchedule: boolean;
    showDocumentsSection: boolean;
    showLocationMap: boolean;
    showShareButtons: boolean;
  };
  newsPage: {
    layout: "with-sidebar" | "fullwidth" | "magazine";
    showFeaturedImage: boolean;
    showAuthorAndDate: boolean;
    showRelatedArticles: boolean;
    showShareButtons: boolean;
  };
  pages: {
    showBreadcrumbs: boolean;
    showLastUpdated: boolean;
  };
}

export interface ThemeCustomCode {
  customCss: string;
  headScripts: string;
  bodyScripts: string;
}

export interface SiteThemeSettings {
  branding: ThemeBranding;
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayout;
  header: ThemeHeader;
  footer: ThemeFooter;
  templates: ThemeTemplates;
  customCode: ThemeCustomCode;
  updatedAt?: string;
}

export const DEFAULT_THEME_SETTINGS: SiteThemeSettings = {
  branding: {
    logoMode: "icon_and_text",
    logoUrl: "",
    logoDarkUrl: "",
    logoIconUrl: "",
    logoHeight: 40,
    logoWidth: 180,
    faviconUrl: "",
    siteTitle: "Šumadija sajam",
    siteTagline: "Kragujevac — Sajamski & Kongresni Centar",
    showTagline: true,
    useTextLogo: true,
    brandBadgeLetter: "Š",
  },
  colors: {
    preset: "sumadija-classic",
    primary: "#0C2A1E",
    primarySoft: "#14503A",
    accent: "#E4761B",
    gold: "#C99B3B",
    background: "#FFFFFF",
    surface: "#F8F9FA",
    foreground: "#1E293B",
    headerBg: "#0C2A1E",
    headerText: "#FFFFFF",
    footerBg: "#081C14",
    heroOverlayOpacity: 65,
  },
  typography: {
    preset: "urbanist-epilogue",
    displayFont: "Urbanist",
    sansFont: "Epilogue",
    baseFontSize: "16px",
    headingsWeight: "700",
    headingLetterSpacing: "normal",
  },
  layout: {
    containerMaxWidth: "1280px",
    borderRadius: "4px",
    cardShadow: "subtle",
    cardBorders: true,
    enableAnimations: true,
  },
  header: {
    headerStyle: "sticky",
    showTopNoticeBar: true,
    topNoticeText: "🎟️ Sajamska sezona 2027 u Kragujevcu • Radno vreme 10:00 - 19:00",
    topNoticeLink: "/dogadjaji",
    topNoticeBg: "#081C14",
    showSearchButton: true,
    showLangSwitcher: true,
    ctaButtonEnabled: true,
    ctaButtonText: "Postanite izlagač",
    ctaButtonUrl: "/izlagaci/prijava",
  },
  footer: {
    footerStyle: "columns-4",
    showSocials: true,
    facebookUrl: "https://facebook.com/sumadijasajam",
    instagramUrl: "https://instagram.com/sumadijasajam",
    linkedinUrl: "https://linkedin.com/company/sumadijasajam",
    youtubeUrl: "https://youtube.com/@sumadijasajam",
    customCopyright: "Šumadija sajam d.o.o. Kragujevac. Sva prava zadržana.",
    showNewsletter: true,
    showPartnersStrip: true,
  },
  templates: {
    homepage: {
      showHero: true,
      showUpcomingEvents: true,
      eventsLayout: "grid",
      showLatestNews: true,
      showStatsCounters: true,
      showPartners: true,
      showCtaBanner: true,
    },
    eventPage: {
      headerLayout: "hero-banner",
      showProgramSchedule: true,
      showDocumentsSection: true,
      showLocationMap: true,
      showShareButtons: true,
    },
    newsPage: {
      layout: "with-sidebar",
      showFeaturedImage: true,
      showAuthorAndDate: true,
      showRelatedArticles: true,
      showShareButtons: true,
    },
    pages: {
      showBreadcrumbs: true,
      showLastUpdated: true,
    },
  },
  customCode: {
    customCss: "",
    headScripts: "",
    bodyScripts: "",
  },
};

export const COLOR_PRESETS: Record<ThemeColorPreset, Partial<ThemeColors>> = {
  "sumadija-classic": {
    preset: "sumadija-classic",
    primary: "#0C2A1E",
    primarySoft: "#14503A",
    accent: "#E4761B",
    gold: "#C99B3B",
    background: "#FFFFFF",
    surface: "#F8F9FA",
    foreground: "#1E293B",
    headerBg: "#0C2A1E",
    headerText: "#FFFFFF",
    footerBg: "#081C14",
    heroOverlayOpacity: 65,
  },
  "royal-navy": {
    preset: "royal-navy",
    primary: "#0F172A",
    primarySoft: "#1E293B",
    accent: "#3B82F6",
    gold: "#D97706",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    foreground: "#0F172A",
    headerBg: "#0F172A",
    headerText: "#FFFFFF",
    footerBg: "#020617",
    heroOverlayOpacity: 70,
  },
  "emerald-prestige": {
    preset: "emerald-prestige",
    primary: "#064E3B",
    primarySoft: "#047857",
    accent: "#10B981",
    gold: "#F59E0B",
    background: "#FFFFFF",
    surface: "#F0FDF4",
    foreground: "#064E3B",
    headerBg: "#064E3B",
    headerText: "#FFFFFF",
    footerBg: "#022C22",
    heroOverlayOpacity: 60,
  },
  "crimson-energy": {
    preset: "crimson-energy",
    primary: "#881337",
    primarySoft: "#BE123C",
    accent: "#F43F5E",
    gold: "#EAB308",
    background: "#FFFFFF",
    surface: "#FFF1F2",
    foreground: "#881337",
    headerBg: "#881337",
    headerText: "#FFFFFF",
    footerBg: "#4C0519",
    heroOverlayOpacity: 65,
  },
  "modern-slate": {
    preset: "modern-slate",
    primary: "#18181B",
    primarySoft: "#27272A",
    accent: "#6366F1",
    gold: "#F59E0B",
    background: "#FFFFFF",
    surface: "#FAFAFA",
    foreground: "#18181B",
    headerBg: "#18181B",
    headerText: "#FFFFFF",
    footerBg: "#09090B",
    heroOverlayOpacity: 70,
  },
  "custom": {
    preset: "custom",
  },
};

export const FONT_PRESETS: Record<TypographyPreset, Partial<ThemeTypography>> = {
  "urbanist-epilogue": {
    preset: "urbanist-epilogue",
    displayFont: "Urbanist",
    sansFont: "Epilogue",
  },
  "outfit-inter": {
    preset: "outfit-inter",
    displayFont: "Outfit",
    sansFont: "Inter",
  },
  "plus-jakarta-sora": {
    preset: "plus-jakarta-sora",
    displayFont: "Plus Jakarta Sans",
    sansFont: "Sora",
  },
  "montserrat-dm": {
    preset: "montserrat-dm",
    displayFont: "Montserrat",
    sansFont: "DM Sans",
  },
  "cinzel-inter": {
    preset: "cinzel-inter",
    displayFont: "Cinzel",
    sansFont: "Inter",
  },
};
