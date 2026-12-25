import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { 
  X, 
  ChevronDown, 
  Ticket, 
  Navigation, 
  MapPin, 
  Calendar, 
  Building2, 
  Users, 
  FileText, 
  Phone, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  Megaphone, 
  Info,
  CalendarDays,
  Send
} from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";
import { useThemeSettings } from "@/lib/theme/ThemeContext";
import { useUpcomingNavEvents } from "@/lib/hooks/useUpcomingNavEvents";

interface MobileNavigationDrawerProps {
  open: boolean;
  onClose: () => void;
}

interface NavSection {
  id: string;
  title: string;
  icon: React.ElementType;
  items: { label: string; to: string; desc?: string }[];
}

const navSections: NavSection[] = [
  {
    id: "fairs",
    title: "Sajmovi & Manifestacije",
    icon: CalendarDays,
    items: [
      { label: "Kalendar manifestacija", to: "/dogadjaji/kalendar", desc: "Mesečni i godišnji pregled" },
      { label: "Predstojeći događaji", to: "/dogadjaji", desc: "Sve aktuelne izložbe i sajmovi" },
      { label: "Arhiva manifestacija", to: "/dogadjaji/arhiva", desc: "Pregled ranije održanih sajmova" },
      { label: "Prijava posetilaca i ulaznice", to: "/posetioci", desc: "Cene karata i radno vreme" },
    ],
  },
  {
    id: "exhibitors",
    title: "Izlagači",
    icon: Building2,
    items: [
      { label: "Online prijava za izlaganje", to: "/izlagaci/prijava", desc: "Formular i poručivanje prostora" },
      { label: "Preuzmite PDF obrasce", to: "/izlagaci", desc: "Zvanični formulari za učešće" },
      { label: "Vodič i informacije za izlagače", to: "/izlagaci", desc: "Pravilnici, rokovi i uslovi" },
      { label: "Uređenje štandova i oprema", to: "/usluge", desc: "Modularna i unikatna oprema" },
      { label: "Marketinške i promo usluge", to: "/usluge", desc: "Brendiranje i medijska promocija" },
    ],
  },
  {
    id: "visitors",
    title: "Posetioci",
    icon: Users,
    items: [
      { label: "Informacije za posetioce", to: "/posetioci", desc: "Ulaznice, satnice i protokoli" },
      { label: "Kako do Sajma & Mapa", to: "/posetioci/lokacija", desc: "Uputstva za dolazak i navigacija" },
      { label: "Parking i ulazne kapije", to: "/posetioci/lokacija", desc: "Kapacitet i raspored zona" },
      { label: "Često postavljana pitanja (FAQ)", to: "/posetioci/faq", desc: "Sve najvažnije informacije" },
    ],
  },
  {
    id: "space",
    title: "Prostor i Hale",
    icon: MapPin,
    items: [
      { label: "Sajamske hale (Hala 1 & 2)", to: "/prostor", desc: "Površine, visine i kapaciteti" },
      { label: "Kongresni centar i sale", to: "/prostor", desc: "Audio-vizuelna oprema i sale za sastanke" },
      { label: "Zakup prostora i komercijalni uslovi", to: "/prostor/zakup", desc: "Za organizatore događaja" },
    ],
  },
  {
    id: "news",
    title: "Vesti & Mediji",
    icon: Megaphone,
    items: [
      { label: "Najnovije vesti i saopštenja", to: "/vesti", desc: "Aktuelna dešavanja" },
      { label: "Foto i video galerija", to: "/galerija", desc: "Atmosfera sa manifestacija" },
      { label: "Partneri i sponzori", to: "/partneri", desc: "Institucionalni i privredni partneri" },
    ],
  },
  {
    id: "about",
    title: "O Sajmu",
    icon: Info,
    items: [
      { label: "O Šumadija sajmu", to: "/o-nama", desc: "Istorijat i vizija" },
      { label: "Menadžment i službe", to: "/o-nama", desc: "Direkcija i kontakti sektora" },
      { label: "Javna dokumentacija", to: "/javna-dokumentacija", desc: "Javne nabavke i zvanična akta" },
      { label: "Kontakt & Informacije", to: "/kontakt", desc: "Brojevi telefona i lokacija" },
    ],
  },
];

export function MobileNavigationDrawer({ open, onClose }: MobileNavigationDrawerProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    fairs: true, // Default open first accordion
  });
  const { theme } = useThemeSettings();
  const headerConfig = theme.header;
  const { featuredNavEvents, activeYear } = useUpcomingNavEvents();

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100000] lg:hidden text-primary-foreground animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Drawer Panel */}
      <div
        className="absolute inset-y-0 left-0 w-full max-w-[90%] sm:max-w-[420px] bg-primary flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-left duration-300 border-r border-primary-line/40"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {/* Sticky Top Header Bar */}
        <div
          className="sticky top-0 z-30 bg-primary/95 backdrop-blur-md flex items-center justify-between px-4 py-3.5 border-b border-primary-line"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 0.5rem)" }}
        >
          <div className="flex items-center gap-2">
            <Logo invert />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori meni"
            className="grid h-10 w-10 place-items-center rounded-lg border border-primary-line text-primary-foreground hover:bg-white/10 active:scale-95 transition-all"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {/* Language Switcher Bar */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-primary-line/60">
            <span className="text-xs font-semibold text-primary-foreground/75 px-1 flex items-center gap-1.5">
              <span>🌐</span> Jezik / Language
            </span>
            <LanguageSwitcher
              variant="outline"
              className="border-primary-line bg-primary/40 text-primary-foreground h-8 text-xs font-bold"
            />
          </div>

          {/* Quick Action Tiles Grid (3 items like sajam.net) */}
          <div className="grid grid-cols-3 gap-2">
            <Link
              to="/izlagaci/prijava"
              onClick={onClose}
              className="flex flex-col items-center justify-center text-center gap-1.5 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                <Ticket className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold leading-tight">Prijava</span>
            </Link>

            <Link
              to="/posetioci/lokacija"
              onClick={onClose}
              className="flex flex-col items-center justify-center text-center gap-1.5 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-primary-foreground">
                <Navigation className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold leading-tight">Kako doći</span>
            </Link>

            <Link
              to="/prostor"
              onClick={onClose}
              className="flex flex-col items-center justify-center text-center gap-1.5 p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-primary-foreground">
                <MapPin className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold leading-tight">Plan hala</span>
            </Link>
          </div>

          {/* Dynamic Upcoming Events Mini-Widget */}
          {featuredNavEvents.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-primary-foreground/70">
                  Predstojeći sajmovi
                </h4>
                <Link
                  to="/dogadjaji"
                  onClick={onClose}
                  className="text-[11px] text-accent hover:underline font-semibold"
                >
                  Svi događaji &rarr;
                </Link>
              </div>

              <div className="rounded-xl border border-primary-line overflow-hidden divide-y divide-primary-line bg-white/5">
                {featuredNavEvents.map((evt) => (
                  <Link
                    key={evt.id}
                    to="/dogadjaji/$slug"
                    params={{ slug: evt.slug }}
                    onClick={onClose}
                    className="flex items-center gap-3 p-2.5 hover:bg-white/10 transition-colors group"
                  >
                    <div className="w-13 text-center shrink-0">
                      <div className="text-xs font-extrabold text-white">{evt.startShort}</div>
                      {evt.endShort && (
                        <div className="text-[10px] text-primary-foreground/60">- {evt.endShort}</div>
                      )}
                    </div>
                    <div className="h-6 w-px bg-primary-line shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold line-clamp-1 group-hover:text-accent transition-colors">
                        {evt.title}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="inline-flex items-center rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider bg-accent/20 text-accent border border-accent/30">
                          {evt.badge}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-primary-foreground/40 group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Structured Navigation Accordions (sajam.net style) */}
          <nav aria-label="Mobilna kategorizovana navigacija" className="space-y-1.5 pt-2 border-t border-primary-line">
            {navSections.map((sec) => {
              const isOpen = !!openSections[sec.id];
              const Icon = sec.icon;

              return (
                <div key={sec.id} className="rounded-xl border border-primary-line/70 bg-white/5 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className="w-full flex items-center justify-between px-3.5 py-3 text-left font-bold text-sm hover:bg-white/10 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-accent shrink-0" />
                      <span>{sec.title}</span>
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-primary-foreground/60 transition-transform duration-200",
                        isOpen && "rotate-180 text-accent"
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-3 pb-3 pt-1 border-t border-primary-line/50 space-y-1 bg-black/15">
                      {sec.items.map((sub, sIdx) => (
                        <Link
                          key={sIdx}
                          to={sub.to}
                          onClick={onClose}
                          className="flex flex-col rounded-lg px-2.5 py-2 hover:bg-white/10 transition-colors group"
                        >
                          <span className="text-xs font-semibold text-primary-foreground group-hover:text-accent transition-colors flex items-center justify-between">
                            <span>
                              {sub.to === "/dogadjaji/kalendar"
                                ? `Kalendar manifestacija ${activeYear}.`
                                : sub.label}
                            </span>
                            <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-accent" />
                          </span>
                          {sub.desc && (
                            <span className="text-[10px] text-primary-foreground/60 line-clamp-1 mt-0.5">
                              {sub.desc}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Quick Contact Box */}
          <div className="p-3.5 rounded-xl border border-primary-line bg-white/5 space-y-2 text-xs text-primary-foreground/80">
            <div className="text-[11px] font-bold uppercase tracking-wider text-primary-foreground/60 mb-1">
              Direktan kontakt
            </div>
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
              <span>{site.phone}</span>
            </a>
            <a
              href={`mailto:${site.email}`}
              className="flex items-center gap-2 hover:text-white transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-accent shrink-0" />
              <span className="truncate">{site.email}</span>
            </a>
            <div className="flex items-center gap-2 text-primary-foreground/60 pt-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{site.address}</span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action CTA Bar (sajam.net style) */}
        <div className="sticky bottom-0 z-30 bg-primary/95 backdrop-blur-md border-t border-primary-line p-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/dogadjaji/kalendar"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-line bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-bold transition-colors"
            >
              <Calendar className="h-3.5 w-3.5 text-accent" />
              <span>Kalendar</span>
            </Link>
            <Link
              to="/kontakt"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-line bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-bold transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-accent" />
              <span>Kontakt</span>
            </Link>
          </div>

          <Link
            to="/izlagaci/prijava"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 px-4 py-2.5 text-sm font-bold shadow-md transition-all active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
            <span>Postanite izlagač / Prijava</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
