import { useState, useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useThemeSettings } from "@/lib/theme/ThemeContext";
import { 
  COLOR_PRESETS, 
  FONT_PRESETS, 
  ThemeColorPreset, 
  TypographyPreset,
  SiteThemeSettings
} from "@/lib/theme/types";
import { applyThemeCssVariables } from "@/lib/theme/themeService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { cn } from "@/lib/utils";
import { 
  Palette, 
  Type, 
  Layout, 
  Sliders, 
  Save, 
  RotateCcw, 
  Smartphone, 
  Tablet, 
  Monitor, 
  ExternalLink, 
  Image as ImageIcon, 
  Sparkles, 
  Globe, 
  Eye, 
  Check, 
  Code2, 
  Layers, 
  PanelTop, 
  PanelBottom,
  Compass,
  FileText,
  Calendar,
  Share2,
  Brush,
  X
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/theme")({
  head: () => ({
    meta: [
      { title: "Theme Customizer — Šumadija Sajam CMS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminThemeCustomizer,
});

type DeviceMode = "desktop" | "tablet" | "mobile";

const PREVIEW_PAGES = [
  { label: "🏠 Naslovna strana", path: "/" },
  { label: "🎪 Događaj (Sajam venčanja)", path: "/dogadjaji/sajam-vencanja-2027" },
  { label: "📅 Program događaja", path: "/dogadjaji" },
  { label: "📰 Vesti i saopštenja", path: "/vesti" },
  { label: "📄 Strana za izlagače", path: "/izlagaci/uredjenje" },
  { label: "📷 Foto Galerija", path: "/galerija" },
];

function AdminThemeCustomizer() {
  const { theme, updateTheme, resetTheme, saveTheme, isSaving } = useThemeSettings();

  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [previewPath, setPreviewPath] = useState("/");
  const [activeAccordion, setActiveAccordion] = useState<string>("branding");
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<"logo" | "logoDark" | "logoIcon" | "favicon">("logo");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Synchronize the current theme state to the preview iframe in real-time
  const syncIframeTheme = () => {
    try {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          { type: "CMS_THEME_LIVE_UPDATE", theme },
          "*"
        );
      }
      const iframeDoc = iframeRef.current?.contentDocument;
      if (iframeDoc) {
        applyThemeCssVariables(theme, iframeDoc);
      }
    } catch (err) {
      // Cross-origin fallback or loading
    }
  };

  // Run on every theme change for instant zero-latency preview
  useEffect(() => {
    syncIframeTheme();
  }, [theme]);

  // Apply a predefined color preset
  const handleApplyColorPreset = (presetName: ThemeColorPreset) => {
    const preset = COLOR_PRESETS[presetName];
    if (preset) {
      updateTheme("colors", preset);
      toast.success(`Primenjena paleta: ${presetName}`);
    }
  };

  // Apply a predefined font preset
  const handleApplyFontPreset = (presetName: TypographyPreset) => {
    const preset = FONT_PRESETS[presetName];
    if (preset) {
      updateTheme("typography", {
        preset: presetName,
        displayFont: preset.display,
        sansFont: preset.sans,
      });
      toast.success(`Primenjen font: ${preset.label}`);
    }
  };

  const handleMediaSelect = (fileOrUrl: any) => {
    const url = typeof fileOrUrl === "string" 
      ? fileOrUrl 
      : (fileOrUrl?.storage_path || fileOrUrl?.url || "");

    if (!url) return;

    if (mediaTarget === "logo") {
      updateTheme("branding", { logoUrl: url, logoMode: "image_only", useTextLogo: false });
    } else if (mediaTarget === "logoDark") {
      updateTheme("branding", { logoDarkUrl: url });
    } else if (mediaTarget === "logoIcon") {
      updateTheme("branding", { logoIconUrl: url, logoMode: "icon_and_text" });
    } else if (mediaTarget === "favicon") {
      updateTheme("branding", { faviconUrl: url });
    }
    setIsMediaPickerOpen(false);
    toast.success("Slika je uspešno izabrana!");
  };

  const getViewportWidth = () => {
    switch (device) {
      case "mobile":
        return "375px";
      case "tablet":
        return "768px";
      case "desktop":
      default:
        return "100%";
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] -m-6 lg:-m-8 bg-muted/20">
      
      {/* Top Header Bar */}
      <header className="h-14 bg-background border-b px-4 flex items-center justify-between gap-4 shrink-0 z-10 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-accent/15 text-accent flex items-center justify-center font-bold">
            <Brush className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-base leading-tight">Theme & Site Customizer</h1>
            <p className="text-[11px] text-muted-foreground">Prilagođavanje vizuelnog identiteta, boja, tipografije i šablona</p>
          </div>
        </div>

        {/* Center: Device & Page Preview Controls */}
        <div className="hidden md:flex items-center gap-2 bg-muted/50 p-1 rounded-lg border">
          {/* Device Switcher */}
          <div className="flex items-center gap-0.5 bg-background rounded-md p-0.5 border shadow-2xs">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
                device === "desktop" ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Desktop prikaz (100%)"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDevice("tablet")}
              className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
                device === "tablet" ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Tablet prikaz (768px)"
            >
              <Tablet className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
                device === "mobile" ? "bg-accent text-accent-foreground font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Mobilni prikaz (375px)"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Mobilni</span>
            </button>
          </div>

          <div className="h-4 w-px bg-border mx-1" />

          {/* Page Preview Switcher */}
          <Select value={previewPath} onValueChange={setPreviewPath}>
            <SelectTrigger className="h-7 w-[200px] text-xs bg-background border shadow-2xs">
              <SelectValue placeholder="Izaberite stranicu" />
            </SelectTrigger>
            <SelectContent>
              {PREVIEW_PAGES.map((page) => (
                <SelectItem key={page.path} value={page.path} className="text-xs">
                  {page.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetTheme}
            className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            title="Vrati sve na fabrička podešavanja"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Resetuj</span>
          </Button>

          <Button
            size="sm"
            onClick={saveTheme}
            disabled={isSaving}
            className="h-8 text-xs gap-1.5 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold shadow-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? "Objavljivanje..." : "Sačuvaj i Objavi"}</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            asChild
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Otvori javni sajt u novom tabu"
          >
            <a href={previewPath} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Theme Customizer Controls Panel */}
        <aside className="w-full lg:w-[460px] xl:w-[490px] border-r bg-background flex flex-col shrink-0 overflow-hidden shadow-sm">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            <Accordion
              type="single"
              collapsible
              value={activeAccordion}
              onValueChange={setActiveAccordion}
              className="space-y-3"
            >
              
              {/* SECTION 1: IDENTITET I LOGOTIP */}
              <AccordionItem value="branding" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    <span>Identitet sajta, Logotip & Favicon</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  {/* 3-Mode Logo Type Selector */}
                  <div className="space-y-2">
                    <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Format prikaza logotipa
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {/* Opcija 1: icon_and_text */}
                      <button
                        type="button"
                        onClick={() => updateTheme("branding", { logoMode: "icon_and_text", useTextLogo: true })}
                        className={cn(
                          "p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-2",
                          (theme.branding.logoMode === "icon_and_text" || (!theme.branding.logoMode && theme.branding.useTextLogo))
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border bg-card hover:bg-muted/40"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span className="h-6 w-6 rounded bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                            {theme.branding.brandBadgeLetter || "Š"}
                          </span>
                          <span className="font-bold text-[11px]">Ikona + Tekst</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground leading-tight">Mala ikona/slika + naziv 'Šumadija sajam'</p>
                      </button>

                      {/* Opcija 2: text_only */}
                      <button
                        type="button"
                        onClick={() => updateTheme("branding", { logoMode: "text_only", useTextLogo: true })}
                        className={cn(
                          "p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-2",
                          theme.branding.logoMode === "text_only"
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border bg-card hover:bg-muted/40"
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          <Type className="h-4 w-4 text-primary" />
                          <span className="font-bold text-[11px]">Samo tekst</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground leading-tight">Čist tekstualni naslov bez ikone sa strane</p>
                      </button>

                      {/* Opcija 3: image_only */}
                      <button
                        type="button"
                        onClick={() => updateTheme("branding", { logoMode: "image_only", useTextLogo: false })}
                        className={cn(
                          "p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-2",
                          theme.branding.logoMode === "image_only"
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border bg-card hover:bg-muted/40"
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          <ImageIcon className="h-4 w-4 text-accent" />
                          <span className="font-bold text-[11px]">Samo logo (slika)</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground leading-tight">Pun grafički fajl logotipa</p>
                      </button>
                    </div>
                  </div>

                  {/* Mode 1: IKONA + TEKST */}
                  {(theme.branding.logoMode === "icon_and_text" || (!theme.branding.logoMode && theme.branding.useTextLogo)) && (
                    <div className="space-y-4 p-3.5 rounded-lg border bg-muted/20">
                      {/* Mala slika/ikona umesto slova Š */}
                      <div className="space-y-2">
                        <Label className="text-[11px] font-semibold">
                          Mala ikonica / Logo znak (Prikazuje se umesto slova Š)
                        </Label>
                        <div className="flex items-center gap-3">
                          {theme.branding.logoIconUrl ? (
                            <div className="h-11 w-11 bg-white border rounded p-1 flex items-center justify-center shrink-0">
                              <img src={theme.branding.logoIconUrl} alt="Icon Mark" className="max-h-full max-w-full object-contain" />
                            </div>
                          ) : (
                            <div className="h-11 w-11 border border-dashed rounded flex items-center justify-center font-bold text-base text-primary shrink-0 bg-primary/10">
                              {theme.branding.brandBadgeLetter || "Š"}
                            </div>
                          )}
                          <div className="flex-1 space-y-1">
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs flex-1"
                                onClick={() => {
                                  setMediaTarget("logoIcon");
                                  setIsMediaPickerOpen(true);
                                }}
                              >
                                Izaberi malu ikonu (Mediji)
                              </Button>
                              {theme.branding.logoIconUrl && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs text-muted-foreground hover:text-destructive"
                                  onClick={() => updateTheme("branding", { logoIconUrl: "" })}
                                >
                                  Ukloni
                                </Button>
                              )}
                            </div>
                            <Input
                              placeholder="Ili unesite URL male ikonice..."
                              value={theme.branding.logoIconUrl || ""}
                              onChange={(e) => updateTheme("branding", { logoIconUrl: e.target.value })}
                              className="h-7 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Slovo bedža kao fallback */}
                      {!theme.branding.logoIconUrl && (
                        <div className="space-y-1 pt-2 border-t">
                          <Label className="text-[11px]">Slovo bedža (Prikazuje se ako nema slike ikonice)</Label>
                          <Input
                            value={theme.branding.brandBadgeLetter}
                            maxLength={2}
                            onChange={(e) => updateTheme("branding", { brandBadgeLetter: e.target.value })}
                            className="h-8 w-20 text-center font-bold text-base uppercase"
                          />
                        </div>
                      )}

                      {/* Tekstualni naziv i slogan */}
                      <div className="space-y-3 pt-2 border-t">
                        <div className="space-y-1">
                          <Label className="text-[11px]">Naziv brenda (Glavni tekst)</Label>
                          <Input
                            value={theme.branding.siteTitle}
                            onChange={(e) => updateTheme("branding", { siteTitle: e.target.value })}
                            className="h-8"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <Label className="text-[11px]">Slogan / Podnaslov</Label>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-muted-foreground">Prikaži:</span>
                              <Switch
                                checked={theme.branding.showTagline}
                                onCheckedChange={(checked) => updateTheme("branding", { showTagline: checked })}
                              />
                            </div>
                          </div>
                          <Input
                            value={theme.branding.siteTagline}
                            onChange={(e) => updateTheme("branding", { siteTagline: e.target.value })}
                            className="h-8"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mode 2: SAMO TEKST */}
                  {theme.branding.logoMode === "text_only" && (
                    <div className="space-y-3 p-3.5 rounded-lg border bg-muted/20">
                      <div className="space-y-1">
                        <Label className="text-[11px]">Naziv brenda (Glavni tekst)</Label>
                        <Input
                          value={theme.branding.siteTitle}
                          onChange={(e) => updateTheme("branding", { siteTitle: e.target.value })}
                          className="h-8"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <Label className="text-[11px]">Slogan / Podnaslov</Label>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-muted-foreground">Prikaži:</span>
                            <Switch
                              checked={theme.branding.showTagline}
                              onCheckedChange={(checked) => updateTheme("branding", { showTagline: checked })}
                            />
                          </div>
                        </div>
                        <Input
                          value={theme.branding.siteTagline}
                          onChange={(e) => updateTheme("branding", { siteTagline: e.target.value })}
                          className="h-8"
                        />
                      </div>
                    </div>
                  )}

                  {/* Mode 3: SAMO LOGO (SLIKA) */}
                  {theme.branding.logoMode === "image_only" && (
                    <div className="space-y-4 p-3.5 rounded-lg border bg-muted/20">
                      {/* Primary Logo Upload / Select */}
                      <div className="space-y-2">
                        <Label className="text-[11px] font-semibold">Glavni Logo (Za svetli/beli heder i dokumente)</Label>
                        <div className="flex items-center gap-3">
                          {theme.branding.logoUrl ? (
                            <div className="h-12 w-28 bg-white border rounded p-1 flex items-center justify-center shrink-0">
                              <img src={theme.branding.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          ) : (
                            <div className="h-12 w-28 border border-dashed rounded flex items-center justify-center text-[10px] text-muted-foreground shrink-0 bg-muted/30">
                              Nema slike
                            </div>
                          )}
                          <div className="flex-1 space-y-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 w-full text-xs"
                              onClick={() => {
                                setMediaTarget("logo");
                                setIsMediaPickerOpen(true);
                              }}
                            >
                              Izaberi iz Medija biblioteke
                            </Button>
                            <Input
                              placeholder="Ili unesite direktan URL slike..."
                              value={theme.branding.logoUrl || ""}
                              onChange={(e) => updateTheme("branding", { logoUrl: e.target.value, logoMode: "image_only", useTextLogo: false })}
                              className="h-7 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Dark Logo (For dark/green header) */}
                      <div className="space-y-2 pt-2 border-t">
                        <Label className="text-[11px] font-semibold">Beli / Svetli Logo (Za tamnozeleni heder)</Label>
                        <div className="flex items-center gap-3">
                          {theme.branding.logoDarkUrl ? (
                            <div className="h-12 w-28 bg-neutral-900 border rounded p-1 flex items-center justify-center shrink-0">
                              <img src={theme.branding.logoDarkUrl} alt="Dark Logo" className="max-h-full max-w-full object-contain" />
                            </div>
                          ) : (
                            <div className="h-12 w-28 border border-dashed rounded flex items-center justify-center text-[10px] text-muted-foreground shrink-0 bg-neutral-900 text-neutral-400">
                              Isti kao glavni
                            </div>
                          )}
                          <div className="flex-1 space-y-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 w-full text-xs"
                              onClick={() => {
                                setMediaTarget("logoDark");
                                setIsMediaPickerOpen(true);
                              }}
                            >
                              Izaberi beli logo
                            </Button>
                            <Input
                              placeholder="URL belog logotipa..."
                              value={theme.branding.logoDarkUrl || ""}
                              onChange={(e) => updateTheme("branding", { logoDarkUrl: e.target.value })}
                              className="h-7 text-[11px]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Logo Dimensions */}
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px]">
                            <span>Visina:</span>
                            <span className="font-mono font-bold">{theme.branding.logoHeight}px</span>
                          </div>
                          <Slider
                            value={[theme.branding.logoHeight || 40]}
                            min={24}
                            max={80}
                            step={2}
                            onValueChange={([val]) => updateTheme("branding", { logoHeight: val })}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px]">
                            <span>Maks širina:</span>
                            <span className="font-mono font-bold">{theme.branding.logoWidth}px</span>
                          </div>
                          <Slider
                            value={[theme.branding.logoWidth || 180]}
                            min={100}
                            max={320}
                            step={10}
                            onValueChange={([val]) => updateTheme("branding", { logoWidth: val })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Favicon Sekcija sa Browser Tab Preview-om */}
                  <div className="space-y-3 pt-3 border-t">
                    <div>
                      <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Favicon (Ikonica u tabu pretraživača)
                      </Label>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Preporučeni formati: .png, .ico ili .svg (kvadratne dimenzije 32x32px ili 64x64px).
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {theme.branding.faviconUrl ? (
                        <div className="h-10 w-10 bg-card border rounded-lg p-1.5 flex items-center justify-center shrink-0 shadow-xs">
                          <img src={theme.branding.faviconUrl} alt="Favicon" className="max-h-full max-w-full object-contain" />
                        </div>
                      ) : (
                        <div className="h-10 w-10 border border-dashed rounded-lg flex items-center justify-center text-[10px] text-muted-foreground shrink-0 bg-muted/30">
                          32x32
                        </div>
                      )}
                      <div className="flex-1 space-y-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 w-full text-xs"
                          onClick={() => {
                            setMediaTarget("favicon");
                            setIsMediaPickerOpen(true);
                          }}
                        >
                          Izaberi Favicon iz biblioteke
                        </Button>
                        <Input
                          placeholder="URL favicon ikonice (.ico, .png, .svg)..."
                          value={theme.branding.faviconUrl || ""}
                          onChange={(e) => updateTheme("branding", { faviconUrl: e.target.value })}
                          className="h-7 text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Live Browser Tab Preview */}
                    <div className="p-2.5 rounded-lg border bg-muted/40 space-y-1.5">
                      <div className="text-[10px] font-semibold text-muted-foreground flex items-center justify-between">
                        <span>Pretpregled u pretraživaču:</span>
                        <Badge variant="outline" className="text-[9px] h-4">Chrome Tab</Badge>
                      </div>
                      <div className="flex items-center gap-2 bg-card border px-3 py-1.5 rounded-md max-w-xs shadow-xs text-xs">
                        {theme.branding.faviconUrl ? (
                          <img src={theme.branding.faviconUrl} alt="Favicon" className="h-4 w-4 object-contain shrink-0" />
                        ) : (
                          <div className="h-4 w-4 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary shrink-0">
                            Š
                          </div>
                        )}
                        <span className="font-medium truncate flex-1 text-[11px]">
                          {theme.branding.siteTitle || "Šumadija sajam"} — Kragujevac
                        </span>
                        <X className="h-3 w-3 text-muted-foreground/60 shrink-0" />
                      </div>
                    </div>
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 2: BOJE I PALETE */}
              <AccordionItem value="colors" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <Palette className="h-4 w-4 text-accent" />
                    <span>Boje & Palete</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  {/* 1-Click Presets */}
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Gotove kolorne palete (1-Click)
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(COLOR_PRESETS).filter(([k]) => k !== "custom").map(([key, p]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleApplyColorPreset(key as ThemeColorPreset)}
                          className={`p-2 rounded-lg border text-left transition-all hover:scale-[1.02] cursor-pointer ${
                            theme.colors.preset === key ? "ring-2 ring-accent border-accent" : "hover:border-neutral-400"
                          }`}
                        >
                          <div className="flex items-center gap-1 mb-1.5">
                            <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: p.primary }} />
                            <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: p.accent }} />
                            <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: p.gold }} />
                          </div>
                          <p className="text-[11px] font-semibold truncate capitalize">
                            {key.replace("-", " ")}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Individual Color Pickers */}
                  <div className="space-y-3 pt-3 border-t">
                    <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Podešavanje pojedinačnih boja
                    </Label>

                    <div className="grid grid-cols-2 gap-3">
                      
                      {/* Primary Color */}
                      <div className="space-y-1 p-2 rounded border bg-muted/30">
                        <Label className="text-[11px] font-semibold">Primarna boja brenda</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={theme.colors.primary}
                            onChange={(e) => updateTheme("colors", { primary: e.target.value, preset: "custom" })}
                            className="h-7 w-7 rounded border cursor-pointer shrink-0"
                          />
                          <Input
                            value={theme.colors.primary}
                            onChange={(e) => updateTheme("colors", { primary: e.target.value, preset: "custom" })}
                            className="h-7 font-mono text-[11px]"
                          />
                        </div>
                      </div>

                      {/* Accent Color */}
                      <div className="space-y-1 p-2 rounded border bg-muted/30">
                        <Label className="text-[11px] font-semibold">Akcentna / Dugmad boja</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={theme.colors.accent}
                            onChange={(e) => updateTheme("colors", { accent: e.target.value, preset: "custom" })}
                            className="h-7 w-7 rounded border cursor-pointer shrink-0"
                          />
                          <Input
                            value={theme.colors.accent}
                            onChange={(e) => updateTheme("colors", { accent: e.target.value, preset: "custom" })}
                            className="h-7 font-mono text-[11px]"
                          />
                        </div>
                      </div>

                      {/* Header Bg */}
                      <div className="space-y-1 p-2 rounded border bg-muted/30">
                        <Label className="text-[11px] font-semibold">Boja Zaglavlja (Header)</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={theme.colors.headerBg}
                            onChange={(e) => updateTheme("colors", { headerBg: e.target.value, preset: "custom" })}
                            className="h-7 w-7 rounded border cursor-pointer shrink-0"
                          />
                          <Input
                            value={theme.colors.headerBg}
                            onChange={(e) => updateTheme("colors", { headerBg: e.target.value, preset: "custom" })}
                            className="h-7 font-mono text-[11px]"
                          />
                        </div>
                      </div>

                      {/* Footer Bg */}
                      <div className="space-y-1 p-2 rounded border bg-muted/30">
                        <Label className="text-[11px] font-semibold">Boja Podnožja (Footer)</Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={theme.colors.footerBg}
                            onChange={(e) => updateTheme("colors", { footerBg: e.target.value, preset: "custom" })}
                            className="h-7 w-7 rounded border cursor-pointer shrink-0"
                          />
                          <Input
                            value={theme.colors.footerBg}
                            onChange={(e) => updateTheme("colors", { footerBg: e.target.value, preset: "custom" })}
                            className="h-7 font-mono text-[11px]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Hero Overlay Opacity Slider */}
                    <div className="space-y-2 p-3 rounded-lg border bg-muted/20 pt-3">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold">Zatamnjenje Hero slika / pozadine:</span>
                        <span className="font-mono font-bold text-accent">{theme.colors.heroOverlayOpacity}%</span>
                      </div>
                      <Slider
                        value={[theme.colors.heroOverlayOpacity || 65]}
                        min={0}
                        max={100}
                        step={5}
                        onValueChange={([val]) => updateTheme("colors", { heroOverlayOpacity: val })}
                      />
                    </div>

                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 3: TIPOGRAFIJA */}
              <AccordionItem value="typography" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <Type className="h-4 w-4 text-accent" />
                    <span>Tipografija & Fontovi</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  {/* Preset font pairs */}
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Usklađeni parovi fontova
                    </Label>
                    <div className="space-y-1.5">
                      {Object.entries(FONT_PRESETS).map(([key, f]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleApplyFontPreset(key as TypographyPreset)}
                          className={`w-full p-2.5 rounded-lg border text-left flex items-center justify-between transition-all hover:bg-muted/40 cursor-pointer ${
                            theme.typography.preset === key ? "ring-2 ring-accent border-accent bg-accent/5 font-semibold" : ""
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-foreground">{f.label}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Naslovi: <span className="font-bold text-foreground">{f.display}</span> • Tekst: <span className="font-bold text-foreground">{f.sans}</span>
                            </p>
                          </div>
                          {theme.typography.preset === key && (
                            <Check className="h-4 w-4 text-accent" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Sizes & Weight */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold">Osnovna veličina teksta</Label>
                      <Select
                        value={theme.typography.baseFontSize}
                        onValueChange={(val: any) => updateTheme("typography", { baseFontSize: val })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="14px">14px (Kompaktno)</SelectItem>
                          <SelectItem value="15px">15px (Srednje)</SelectItem>
                          <SelectItem value="16px">16px (Standardno)</SelectItem>
                          <SelectItem value="17px">17px (Krupno)</SelectItem>
                          <SelectItem value="18px">18px (Vrlo krupno)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold">Debljina naslova</Label>
                      <Select
                        value={theme.typography.headingsWeight}
                        onValueChange={(val: any) => updateTheme("typography", { headingsWeight: val })}
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="600">Semi-Bold (600)</SelectItem>
                          <SelectItem value="700">Bold (700)</SelectItem>
                          <SelectItem value="800">Extra-Bold (800)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 4: IZGLED, OBLIK & KARTICE */}
              <AccordionItem value="layout" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <Layout className="h-4 w-4 text-accent" />
                    <span>Izgled & Oblik (Kontejner, Radijus, Senke)</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  {/* Border Radius Selection */}
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold">Zaobljenost uglova elemenata (Border Radius)</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Oštro (0px)", value: "0px" },
                        { label: "Diskretno (4px)", value: "4px" },
                        { label: "Standard (8px)", value: "8px" },
                        { label: "Moderno (12px)", value: "12px" },
                        { label: "Zaobljeno (16px)", value: "16px" },
                        { label: "Pill (24px)", value: "24px" },
                      ].map((r) => (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => updateTheme("layout", { borderRadius: r.value as any })}
                          className={`p-2 border text-center text-xs transition-all cursor-pointer ${
                            theme.layout.borderRadius === r.value ? "bg-accent text-accent-foreground font-semibold border-accent" : "hover:bg-muted"
                          }`}
                          style={{ borderRadius: r.value }}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Container Max Width */}
                  <div className="space-y-1.5 pt-2 border-t">
                    <Label className="text-[11px] font-semibold">Maksimalna širina sadržaja (Container Width)</Label>
                    <Select
                      value={theme.layout.containerMaxWidth}
                      onValueChange={(val: any) => updateTheme("layout", { containerMaxWidth: val })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1140px">1140px (Kompaktno)</SelectItem>
                        <SelectItem value="1280px">1280px (Standardno - Preporučeno)</SelectItem>
                        <SelectItem value="1400px">1400px (Široko)</SelectItem>
                        <SelectItem value="1536px">1536px (Ekstra široko)</SelectItem>
                        <SelectItem value="100%">100% (Full Width)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Card Styling */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                    <div className="flex items-center justify-between p-2.5 rounded border bg-muted/20">
                      <div>
                        <p className="font-semibold text-foreground text-[11px]">Ivice kartica</p>
                        <p className="text-[10px] text-muted-foreground">Prikaži diskretne bordere</p>
                      </div>
                      <Switch
                        checked={theme.layout.cardBorders}
                        onCheckedChange={(checked) => updateTheme("layout", { cardBorders: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded border bg-muted/20">
                      <div>
                        <p className="font-semibold text-foreground text-[11px]">Mikro-animacije</p>
                        <p className="text-[10px] text-muted-foreground">Glatke tranzicije na hover</p>
                      </div>
                      <Switch
                        checked={theme.layout.enableAnimations}
                        onCheckedChange={(checked) => updateTheme("layout", { enableAnimations: checked })}
                      />
                    </div>
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 5: ZAGLAVLJE & NAVIGACIJA */}
              <AccordionItem value="header" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <PanelTop className="h-4 w-4 text-accent" />
                    <span>Zaglavlje & Navigacija (Header)</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  {/* Header Style */}
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-semibold">Ponašanje zaglavlja pri skrolu</Label>
                    <Select
                      value={theme.header.headerStyle}
                      onValueChange={(val: any) => updateTheme("header", { headerStyle: val })}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sticky">Fiksirano na vrhu (Sticky - Prati skrol)</SelectItem>
                        <SelectItem value="static">Statično (Ostaje na vrhu stranice)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Top Notice Bar */}
                  <div className="space-y-3 p-3 rounded-lg border bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">Gornja obaveštajna traka (Top Notice)</p>
                        <p className="text-[10px] text-muted-foreground">Prikazuje se na samom vrhu iznad menija</p>
                      </div>
                      <Switch
                        checked={theme.header.showTopNoticeBar}
                        onCheckedChange={(checked) => updateTheme("header", { showTopNoticeBar: checked })}
                      />
                    </div>

                    {theme.header.showTopNoticeBar && (
                      <div className="space-y-2 pt-2 border-t">
                        <div className="space-y-1">
                          <Label className="text-[11px]">Tekst obaveštenja / najave</Label>
                          <Input
                            value={theme.header.topNoticeText}
                            onChange={(e) => updateTheme("header", { topNoticeText: e.target.value })}
                            className="h-8 text-xs"
                            placeholder="npr. 🎟️ Sajamska sezona 2026..."
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px]">Link ka stranici (URL)</Label>
                          <Input
                            value={theme.header.topNoticeLink}
                            onChange={(e) => updateTheme("header", { topNoticeLink: e.target.value })}
                            className="h-8 text-xs font-mono"
                            placeholder="/dogadjaji"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Header CTA Button */}
                  <div className="space-y-3 p-3 rounded-lg border bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">Istaknuto CTA dugme u hederu</p>
                        <p className="text-[10px] text-muted-foreground">Narandžasto dugme sa desne strane</p>
                      </div>
                      <Switch
                        checked={theme.header.ctaButtonEnabled}
                        onCheckedChange={(checked) => updateTheme("header", { ctaButtonEnabled: checked })}
                      />
                    </div>

                    {theme.header.ctaButtonEnabled && (
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                        <div className="space-y-1">
                          <Label className="text-[11px]">Tekst dugmeta</Label>
                          <Input
                            value={theme.header.ctaButtonText}
                            onChange={(e) => updateTheme("header", { ctaButtonText: e.target.value })}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px]">URL adresa</Label>
                          <Input
                            value={theme.header.ctaButtonUrl}
                            onChange={(e) => updateTheme("header", { ctaButtonUrl: e.target.value })}
                            className="h-8 text-xs font-mono"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 6: PODNOŽJE (FOOTER) */}
              <AccordionItem value="footer" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <PanelBottom className="h-4 w-4 text-accent" />
                    <span>Podnožje sajta (Footer)</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold">Tekst autorskih prava (Copyright)</Label>
                    <Input
                      value={theme.footer.customCopyright}
                      onChange={(e) => updateTheme("footer", { customCopyright: e.target.value })}
                      className="h-8 text-xs"
                    />
                  </div>

                  {/* Social Links */}
                  <div className="space-y-3 p-3 rounded-lg border bg-muted/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-foreground">Prikaz linkova ka društvenim mrežama</p>
                        <p className="text-[10px] text-muted-foreground">Facebook, Instagram, LinkedIn, YouTube</p>
                      </div>
                      <Switch
                        checked={theme.footer.showSocials}
                        onCheckedChange={(checked) => updateTheme("footer", { showSocials: checked })}
                      />
                    </div>

                    {theme.footer.showSocials && (
                      <div className="space-y-2 pt-2 border-t">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-[10px]">Facebook URL</Label>
                            <Input
                              value={theme.footer.facebookUrl}
                              onChange={(e) => updateTheme("footer", { facebookUrl: e.target.value })}
                              className="h-7 text-[11px] font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">Instagram URL</Label>
                            <Input
                              value={theme.footer.instagramUrl}
                              onChange={(e) => updateTheme("footer", { instagramUrl: e.target.value })}
                              className="h-7 text-[11px] font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">YouTube URL</Label>
                            <Input
                              value={theme.footer.youtubeUrl}
                              onChange={(e) => updateTheme("footer", { youtubeUrl: e.target.value })}
                              className="h-7 text-[11px] font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">LinkedIn URL</Label>
                            <Input
                              value={theme.footer.linkedinUrl}
                              onChange={(e) => updateTheme("footer", { linkedinUrl: e.target.value })}
                              className="h-7 text-[11px] font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 7: ŠABLONI STRANICA (TEMPLATES) */}
              <AccordionItem value="templates" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 text-accent" />
                    <span>Šabloni & Vidljivost sekcija</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-4 text-xs">
                  
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Sekcije na Naslovnoj strani
                    </Label>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 rounded border bg-muted/10">
                        <span className="font-medium">Hero baner kampanje</span>
                        <Switch
                          checked={theme.templates.homepage.showHero}
                          onCheckedChange={(checked) => updateTheme("templates", {
                            ...theme.templates,
                            homepage: { ...theme.templates.homepage, showHero: checked }
                          })}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2 rounded border bg-muted/10">
                        <span className="font-medium">Predstojeći događaji (Program)</span>
                        <Switch
                          checked={theme.templates.homepage.showUpcomingEvents}
                          onCheckedChange={(checked) => updateTheme("templates", {
                            ...theme.templates,
                            homepage: { ...theme.templates.homepage, showUpcomingEvents: checked }
                          })}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2 rounded border bg-muted/10">
                        <span className="font-medium">Najnovije vesti i saopštenja</span>
                        <Switch
                          checked={theme.templates.homepage.showLatestNews}
                          onCheckedChange={(checked) => updateTheme("templates", {
                            ...theme.templates,
                            homepage: { ...theme.templates.homepage, showLatestNews: checked }
                          })}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2 rounded border bg-muted/10">
                        <span className="font-medium">Statistički brojači & O sajmu</span>
                        <Switch
                          checked={theme.templates.homepage.showStatsCounters}
                          onCheckedChange={(checked) => updateTheme("templates", {
                            ...theme.templates,
                            homepage: { ...theme.templates.homepage, showStatsCounters: checked }
                          })}
                        />
                      </div>

                      <div className="flex items-center justify-between p-2 rounded border bg-muted/10">
                        <span className="font-medium">Sekcija Partneri & Sponzori</span>
                        <Switch
                          checked={theme.templates.homepage.showPartners}
                          onCheckedChange={(checked) => updateTheme("templates", {
                            ...theme.templates,
                            homepage: { ...theme.templates.homepage, showPartners: checked }
                          })}
                        />
                      </div>
                    </div>
                  </div>

                </AccordionContent>
              </AccordionItem>

              {/* SECTION 8: PRILAGOĐENI CSS (CUSTOM CSS) */}
              <AccordionItem value="customCode" className="border rounded-xl px-4 bg-card shadow-2xs">
                <AccordionTrigger className="hover:no-underline py-3.5 text-sm font-semibold">
                  <div className="flex items-center gap-2.5">
                    <Code2 className="h-4 w-4 text-accent" />
                    <span>Prilagođeni CSS (Custom CSS)</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2 pb-4 space-y-3 text-xs">
                  <p className="text-[11px] text-muted-foreground">
                    Dodajte sopstveni CSS kod koji će se odmah primeniti na sajtu i u pretprikazu:
                  </p>
                  <Textarea
                    value={theme.customCode?.customCss || ""}
                    onChange={(e) => updateTheme("customCode", { customCss: e.target.value })}
                    placeholder="/* Primer prilagođenog stila */&#10;.custom-class {&#10;  border-radius: 20px;&#10;}"
                    className="font-mono text-[11px] h-36 bg-neutral-950 text-emerald-400 border-neutral-800"
                  />
                </AccordionContent>
              </AccordionItem>

            </Accordion>
          </div>
        </aside>

        {/* Right Side: Interactive Real-Time Live Preview Viewport */}
        <main className="flex-1 bg-muted/40 p-4 md:p-6 flex flex-col items-center justify-center overflow-auto">
          
          <div 
            className="h-full bg-background rounded-xl shadow-2xl border flex flex-col overflow-hidden transition-all duration-300 relative"
            style={{ 
              width: getViewportWidth(),
              maxWidth: "100%",
            }}
          >
            {/* Viewport Status Header */}
            <div className="h-8 bg-muted/60 border-b px-3 flex items-center justify-between text-[11px] text-muted-foreground select-none shrink-0">
              <div className="flex items-center gap-2 font-mono truncate">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Pretprikaz uživo: <strong>{previewPath}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-background px-1.5 py-0.5 rounded border font-mono">
                  {device.toUpperCase()} ({getViewportWidth()})
                </span>
              </div>
            </div>

            {/* Live Interactive Iframe */}
            <iframe
              ref={iframeRef}
              key={previewPath}
              src={previewPath}
              onLoad={syncIframeTheme}
              title="Live Site Preview"
              className="flex-1 w-full border-0 bg-background"
            />
          </div>

        </main>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        onSelect={handleMediaSelect}
      />

    </div>
  );
}
