import React, { useMemo, useState } from "react";
import { VisualBlockType } from "@/lib/cms/visualBlocks";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Heading as HeadingIcon,
  FileText,
  Grid,
  Megaphone,
  HelpCircle,
  BarChart3,
  Image as ImageIcon,
  Images,
  PhoneCall,
  Minus,
  Plus,
  Search,
  ChevronDown,
  MessageSquareQuote,
  CreditCard,
  Timer,
  FolderKanban,
  Handshake,
  Users,
  SplitSquareHorizontal,
  PlaySquare,
  ListOrdered,
  MapPin,
  X,
  GripVertical,
} from "lucide-react";

interface VisualWidgetPaletteProps {
  onAddWidget: (type: VisualBlockType) => void;
  insertAtIndex?: number | null;
  onCancelInsert?: () => void;
}

interface WidgetDef {
  type: VisualBlockType;
  label: string;
  description: string;
  icon: React.ElementType;
  badge?: string;
  keywords: string;
}

interface WidgetCategory {
  id: string;
  label: string;
  widgets: WidgetDef[];
}

export const WIDGET_CATEGORIES: WidgetCategory[] = [
  {
    id: "hero",
    label: "Glavne sekcije",
    widgets: [
      {
        type: "hero",
        label: "Hero baner",
        description: "Naslovni baner sa slikom, bedžom i 2 dugmeta",
        icon: Sparkles,
        badge: "Core",
        keywords: "hero banner naslovna pocetna",
      },
      {
        type: "ctaBanner",
        label: "Poziv na akciju (CTA)",
        description: "Istaknuta traka za konverziju i prijave",
        icon: Megaphone,
        badge: "Konverzija",
        keywords: "cta call to action prijava dugme",
      },
      {
        type: "statsCounter",
        label: "Statistika i brojači",
        description: "Ključne brojke u kolonama sa sufiksom",
        icon: BarChart3,
        keywords: "stats counter brojaci brojke",
      },
    ],
  },
  {
    id: "pro",
    label: "Elementor Pro",
    widgets: [
      {
        type: "pricingTable",
        label: "Cenovnik paketa",
        description: "Paketi u 2–3 kolone sa bedžom i listom pogodnosti",
        icon: CreditCard,
        badge: "PRO",
        keywords: "pricing table cenovnik paketi cene",
      },
      {
        type: "countdownTimer",
        label: "Odbrojavanje (Timer)",
        description: "Live sat do početka sajma ili roka prijave",
        icon: Timer,
        badge: "PRO",
        keywords: "countdown timer sat datum odbrojavanje",
      },
      {
        type: "testimonialSlider",
        label: "Utisci izlagača (Slider)",
        description: "Karusel citata sa ocenama i autorima",
        icon: MessageSquareQuote,
        badge: "PRO",
        keywords: "testimonial slider utisci recenzije citati",
      },
      {
        type: "videoEmbed",
        label: "Video (YouTube / Vimeo)",
        description: "Responsivni video plejer sa proporcijama",
        icon: PlaySquare,
        badge: "PRO",
        keywords: "video youtube vimeo embed film",
      },
    ],
  },
  {
    id: "addons",
    label: "Popularni Addonovi",
    widgets: [
      {
        type: "tabsShowcase",
        label: "Napredni tabovi",
        description: "Interaktivne kartice (hale, paketi, programi)",
        icon: FolderKanban,
        badge: "Addon",
        keywords: "tabs tabovi showcase essential",
      },
      {
        type: "beforeAfter",
        label: "Pre / Posle klizač",
        description: "Poređenje dve fotografije prevlačenjem",
        icon: SplitSquareHorizontal,
        badge: "Addon",
        keywords: "before after compare klizac poredjenje",
      },
      {
        type: "timeline",
        label: "Vremenska linija",
        description: "Raspored programa ili istorijat po koracima",
        icon: ListOrdered,
        badge: "Addon",
        keywords: "timeline raspored satnica program istorija",
      },
      {
        type: "teamGrid",
        label: "Tim i govornici",
        description: "Kartice članova tima ili predavača",
        icon: Users,
        badge: "Addon",
        keywords: "team members govornici tim ljudi",
      },
      {
        type: "logoCarousel",
        label: "Traka partnera",
        description: "Logotipi pokrovitelja i partnera sajma",
        icon: Handshake,
        badge: "Addon",
        keywords: "logos partners sponzori brendovi",
      },
      {
        type: "mapEmbed",
        label: "Google Mapa",
        description: "Ugrađena mapa sa karticom adrese",
        icon: MapPin,
        badge: "Addon",
        keywords: "map google mapa lokacija adresa",
      },
    ],
  },
  {
    id: "content",
    label: "Osnovni sadržaj",
    widgets: [
      {
        type: "heading",
        label: "Naslov sekcije",
        description: "H1–H4 naslov sa nad-oznakom i linijom",
        icon: HeadingIcon,
        keywords: "heading title naslov podnaslov",
      },
      {
        type: "richText",
        label: "Tekst (WYSIWYG)",
        description: "Formatirani tekst preko Tiptap editora",
        icon: FileText,
        keywords: "text richtext paragraph wysiwyg tiptap",
      },
      {
        type: "featuresGrid",
        label: "Mreža pogodnosti",
        description: "Kartice sa ikonicama, opisom i linkom",
        icon: Grid,
        keywords: "features grid icon box kartice",
      },
      {
        type: "faqAccordion",
        label: "Česta pitanja (FAQ)",
        description: "Interaktivna harmonika pitanja i odgovora",
        icon: HelpCircle,
        keywords: "faq accordion pitanja odgovori",
      },
    ],
  },
  {
    id: "media",
    label: "Mediji i pomoćni",
    widgets: [
      {
        type: "image",
        label: "Fotografija",
        description: "Slika sa WebP optimizacijom i potpisom",
        icon: ImageIcon,
        keywords: "image photo slika fotografija",
      },
      {
        type: "gallery",
        label: "Foto galerija",
        description: "Mreža slika u 2–4 kolone sa opisima",
        icon: Images,
        keywords: "gallery galerija slike album",
      },
      {
        type: "contactCard",
        label: "Kontakt kartica",
        description: "Telefon, email, radno vreme i adresa",
        icon: PhoneCall,
        keywords: "contact kontakt telefon email",
      },
      {
        type: "spacerDivider",
        label: "Razmak i linija",
        description: "Vertikalni razmak ili tanka linija",
        icon: Minus,
        keywords: "spacer divider razmak linija",
      },
    ],
  },
];

export function VisualWidgetPalette({
  onAddWidget,
  insertAtIndex,
  onCancelInsert,
}: VisualWidgetPaletteProps) {
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return WIDGET_CATEGORIES;
    return WIDGET_CATEGORIES.map((cat) => ({
      ...cat,
      widgets: cat.widgets.filter(
        (w) =>
          w.label.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q) ||
          w.keywords.includes(q) ||
          cat.label.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.widgets.length > 0);
  }, [search]);

  const toggleCat = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4 p-3.5">
      {/* Insert-at-index indicator */}
      {insertAtIndex !== null && insertAtIndex !== undefined && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-[11px] font-medium text-foreground">
          <span>Ubacivanje na poziciju #{insertAtIndex + 1}</span>
          {onCancelInsert && (
            <button
              type="button"
              onClick={onCancelInsert}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Otkaži poziciono ubacivanje"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pretraži widgete (npr. cenovnik, mapa...)"
          className="h-8 pl-8 pr-7 text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Obriši pretragu"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground leading-relaxed">
        Prevucite widget direktno na radno platno ili kliknite da ga dodate.
      </p>

      {filteredCategories.length === 0 ? (
        <div className="py-10 text-center text-xs text-muted-foreground">
          Nema widgeta za pretragu „{search}”.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCategories.map((cat) => {
            const isOpen = search.trim() ? true : !collapsed[cat.id];
            return (
              <div key={cat.id} className="space-y-2">
                <button
                  type="button"
                  onClick={() => toggleCat(cat.id)}
                  className="w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground py-1 cursor-pointer"
                >
                  <span>{cat.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? "" : "-rotate-90"}`}
                  />
                </button>

                {isOpen && (
                  <div className="grid grid-cols-2 gap-2">
                    {cat.widgets.map((w) => {
                      const Icon = w.icon;
                      return (
                        <button
                          key={w.type}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("application/x-visual-widget", w.type);
                            e.dataTransfer.effectAllowed = "copy";
                          }}
                          onClick={() => onAddWidget(w.type)}
                          title={w.description}
                          className="group relative flex flex-col items-center justify-center gap-1.5 rounded-lg border bg-card px-2 py-3 text-center transition-all hover:border-primary hover:bg-primary/5 hover:shadow-sm cursor-grab active:cursor-grabbing"
                        >
                          {w.badge && (
                            <span
                              className={`absolute top-1.5 right-1.5 rounded px-1 py-0.5 text-[8px] font-bold uppercase leading-none ${
                                w.badge === "PRO"
                                  ? "bg-accent/15 text-accent"
                                  : w.badge === "Addon"
                                  ? "bg-primary/10 text-primary"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {w.badge}
                            </span>
                          )}
                          <GripVertical className="h-3 w-3 text-muted-foreground/40 absolute top-1.5 left-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="grid h-8 w-8 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                            <Icon className="h-4 w-4" />
                          </div>
                          <span className="text-[11px] font-semibold leading-tight text-foreground group-hover:text-primary">
                            {w.label}
                          </span>
                          <Plus className="h-3 w-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-1 right-1" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
