import React from "react";
import { 
  VisualBlockType 
} from "@/lib/cms/visualBlocks";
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
  Plus
} from "lucide-react";

interface VisualWidgetPaletteProps {
  onAddWidget: (type: VisualBlockType) => void;
}

interface WidgetCategory {
  category: string;
  widgets: {
    type: VisualBlockType;
    label: string;
    description: string;
    icon: React.ElementType;
    badge?: string;
  }[];
}

const WIDGET_CATEGORIES: WidgetCategory[] = [
  {
    category: "Glavne Sekcije",
    widgets: [
      {
        type: "hero",
        label: "Hero Baner",
        description: "Upečatljiv naslovni baner sa slikom i dugmadima",
        icon: Sparkles,
        badge: "Popularno",
      },
      {
        type: "ctaBanner",
        label: "Poziv na Akciju (CTA)",
        description: "Traka za brzu prijavu sa naglašenom pozadinom",
        icon: Megaphone,
        badge: "Konverzija",
      },
      {
        type: "statsCounter",
        label: "Statistika i Brojači",
        description: "Prikaz ključnih cifara i uspeha",
        icon: BarChart3,
      },
    ],
  },
  {
    category: "Sadržaj i Tekst",
    widgets: [
      {
        type: "heading",
        label: "Naslov Sekcije",
        description: "Glavni ili podnaslov sa dekorativnom linijom",
        icon: HeadingIcon,
      },
      {
        type: "richText",
        label: "Tekst Paragraf",
        description: "Bogat tekstualni blok sa formatiranjem",
        icon: FileText,
      },
      {
        type: "featuresGrid",
        label: "Mreža Pogodnosti",
        description: "Kartice sa ikonicama, naslovima i opisima",
        icon: Grid,
        badge: "3-4 kolone",
      },
      {
        type: "faqAccordion",
        label: "Česta Pitanja (FAQ)",
        description: "Interaktivna harmonika sa pitanjima i odgovorima",
        icon: HelpCircle,
      },
    ],
  },
  {
    category: "Mediji i Kontakt",
    widgets: [
      {
        type: "image",
        label: "Fotografija",
        description: "Pojedinačna slika sa opisom i zaobljenjem",
        icon: ImageIcon,
      },
      {
        type: "gallery",
        label: "Foto Galerija",
        description: "Mreža slika u kolonama",
        icon: Images,
      },
      {
        type: "contactCard",
        label: "Kontakt Blok",
        description: "Informacije o adresi, telefonu i radnom vremenu",
        icon: PhoneCall,
      },
      {
        type: "spacerDivider",
        label: "Razmak i Linija",
        description: "Vertikalni razmak ili linija razdvajanja",
        icon: Minus,
      },
    ],
  },
];

export function VisualWidgetPalette({ onAddWidget }: VisualWidgetPaletteProps) {
  return (
    <div className="space-y-6 p-4">
      <div className="border-b pb-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Paleta Elemenata
        </p>
        <p className="text-[11px] text-muted-foreground">
          Kliknite na bilo koji element da ga dodate na radno platno.
        </p>
      </div>

      {WIDGET_CATEGORIES.map((cat) => (
        <div key={cat.category} className="space-y-2.5">
          <h4 className="text-[11px] font-bold text-foreground uppercase tracking-wider">
            {cat.category}
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {cat.widgets.map((w) => {
              const Icon = w.icon;
              return (
                <button
                  key={w.type}
                  type="button"
                  onClick={() => onAddWidget(w.type)}
                  className="group flex items-start gap-3 rounded-lg border bg-card p-2.5 text-left transition-all hover:border-primary hover:bg-primary/5 hover:shadow-sm cursor-pointer"
                >
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground group-hover:text-primary">
                        {w.label}
                      </span>
                      {w.badge && (
                        <span className="rounded bg-accent/15 px-1.5 py-0.2 text-[9px] font-bold text-accent">
                          {w.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">
                      {w.description}
                    </p>
                  </div>
                  <Plus className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
