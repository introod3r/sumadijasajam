import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useThemeSettings } from "@/lib/theme/ThemeContext";

export function Logo({ invert = false, className }: { invert?: boolean; className?: string }) {
  const { theme } = useThemeSettings();
  const branding = theme.branding;

  // Mode: "image_only" | "text_only" | "icon_and_text"
  const mode = branding.logoMode || (branding.useTextLogo ? "icon_and_text" : (branding.logoUrl ? "image_only" : "icon_and_text"));

  // 1. REŽIM: SAMO LOGO (SLIKA)
  if (mode === "image_only" && branding.logoUrl) {
    const currentSrc = invert && branding.logoDarkUrl ? branding.logoDarkUrl : branding.logoUrl;
    return (
      <Link
        to="/"
        aria-label={branding.siteTitle || "Šumadija sajam"}
        className={cn("group flex min-w-0 items-center gap-3", className)}
      >
        <img
          src={currentSrc}
          alt={branding.siteTitle || "Šumadija sajam"}
          style={{
            height: branding.logoHeight ? `${branding.logoHeight}px` : "40px",
            maxWidth: branding.logoWidth ? `${branding.logoWidth}px` : "220px",
            objectFit: "contain",
          }}
          className="transition-transform group-hover:scale-[1.02]"
        />
      </Link>
    );
  }

  const titleParts = (branding.siteTitle || "Šumadija sajam").split(" ");
  const firstWord = titleParts[0] || "Šumadija";
  const restWords = titleParts.slice(1).join(" ") || "sajam";

  // 2. REŽIM: SAMO TEKSTUALNI LOGOTIP (BEZ IKONE/BEDŽA)
  if (mode === "text_only") {
    return (
      <Link
        to="/"
        aria-label={branding.siteTitle || "Šumadija sajam"}
        className={cn("group flex min-w-0 flex-col leading-tight", className)}
      >
        <span className="flex items-center gap-1.5 leading-none">
          <span
            className={cn(
              "font-display text-[17px] font-bold uppercase tracking-[0.16em]",
              invert ? "text-primary-foreground" : "text-primary"
            )}
          >
            {firstWord}
          </span>
          <span
            className={cn(
              "font-display text-[17px] font-light uppercase tracking-[0.32em]",
              invert ? "text-primary-foreground/70" : "text-muted-foreground"
            )}
          >
            {restWords}
          </span>
        </span>
        {branding.showTagline && branding.siteTagline && (
          <span
            className={cn(
              "text-[10px] tracking-wider uppercase mt-1",
              invert ? "text-primary-foreground/50" : "text-muted-foreground/70"
            )}
          >
            {branding.siteTagline}
          </span>
        )}
      </Link>
    );
  }

  // 3. REŽIM: MALI LOGOTIP (IKONA) + TEKST (Šumadija sajam)
  const badgeLetter = branding.brandBadgeLetter || "Š";

  return (
    <Link
      to="/"
      aria-label={branding.siteTitle || "Šumadija sajam"}
      className={cn("group flex min-w-0 items-center gap-3", className)}
    >
      {/* Ako je postavljen mali logotip (ikona), prikaži sliku; u suprotnom stilizovani bedž sa slovom */}
      {branding.logoIconUrl ? (
        <div
          className={cn(
            "h-10 w-10 shrink-0 p-1 flex items-center justify-center border rounded-[var(--radius)] transition-transform group-hover:scale-105 overflow-hidden",
            invert
              ? "border-primary-line bg-white/10"
              : "border-border-strong bg-primary/5"
          )}
        >
          <img
            src={branding.logoIconUrl}
            alt="Logo Mark"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <span
          aria-hidden
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center border font-display text-lg font-bold leading-none rounded-[var(--radius)] transition-transform group-hover:scale-105",
            invert
              ? "border-primary-line text-primary-foreground bg-white/5"
              : "border-border-strong text-primary bg-primary/5",
          )}
        >
          {badgeLetter}
        </span>
      )}

      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-display text-[15px] font-bold uppercase tracking-[0.16em]",
            invert ? "text-primary-foreground" : "text-primary",
          )}
        >
          {firstWord}
        </span>
        <span
          className={cn(
            "block font-display text-[15px] font-light uppercase tracking-[0.32em]",
            invert ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          {restWords}
        </span>
        {branding.showTagline && branding.siteTagline && (
          <span
            className={cn(
              "text-[9px] tracking-wider uppercase block mt-0.5",
              invert ? "text-primary-foreground/50" : "text-muted-foreground/70"
            )}
          >
            {branding.siteTagline}
          </span>
        )}
      </span>
    </Link>
  );
}
