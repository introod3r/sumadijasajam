import { useEffect, useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Menu, Phone, Search, X, Sparkles } from "lucide-react";
import { Logo } from "./Logo";
import { mainNav } from "./nav-items";
import { Container } from "./Section";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";
import { useThemeSettings } from "@/lib/theme/ThemeContext";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { CommandMenu } from "@/components/ui/command-menu";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNavigationDrawer } from "./MobileNavigationDrawer";
import { useUpcomingNavEvents } from "@/lib/hooks/useUpcomingNavEvents";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme } = useThemeSettings();
  const headerConfig = theme.header;
  const { featuredNavEvents, activeYear, nextEvent } = useUpcomingNavEvents();

  const noticeText = (() => {
    const raw = headerConfig?.topNoticeText || "";
    if (!raw) return "";
    // Auto-update default season year if user kept the standard notice template
    const normalized = raw.replace(/Sajamska sezona \d{4}/i, `Sajamska sezona ${activeYear}`);
    if (nextEvent && /Sajamska sezona \d{4}/i.test(raw)) {
      const nextDate = featuredNavEvents[0]?.endShort
        ? `${featuredNavEvents[0].startShort}—${featuredNavEvents[0].endShort}`
        : featuredNavEvents[0]?.startShort;
      return `${normalized} • Sledeći događaj: ${nextEvent.title}${nextDate ? ` (${nextDate})` : ""}`;
    }
    return normalized;
  })();

  const noticeLink =
    headerConfig?.topNoticeLink === "/dogadjaji" && nextEvent
      ? (`/dogadjaji/${nextEvent.slug}` as const)
      : (headerConfig?.topNoticeLink as any);
  
  const navigate = useNavigate();
  const searchParams = useSearch({ strict: false });
  const lang = (searchParams as any).lang || "sr";

  const setLang = (newLang: string) => {
    navigate({
      search: (prev: any) => ({ ...prev, lang: newLang }),
      replace: true
    });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={cn("z-50 bg-primary text-primary-foreground transition-all", headerConfig?.headerStyle === "static" ? "relative" : "sticky top-0")}>
      {/* Customizer Top Announcement / Notice Bar */}
      {headerConfig?.showTopNoticeBar && noticeText && (
        <div className="bg-black/30 border-b border-primary-line/40 py-1.5 px-4 text-center text-xs text-primary-foreground/90 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          <span>{noticeText}</span>
          {noticeLink && (
            <Link to={noticeLink} className="underline hover:text-white font-semibold ml-1 whitespace-nowrap">
              Saznajte više &rarr;
            </Link>
          )}
        </div>
      )}

      {/* Utility strip */}
      <div className="hidden border-b border-primary-line md:block">
        <Container className="flex h-10 items-center justify-between text-[13px] text-primary-foreground/70">
          <div className="flex min-w-0 items-center gap-6">
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 hover:text-primary-foreground"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{site.phone}</span>
            </a>
            <a href={`mailto:${site.email}`} className="truncate hover:text-primary-foreground">
              {site.email}
            </a>
          </div>
          <div className="flex shrink-0 items-center gap-6">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 transition-colors hover:text-primary-foreground focus:outline-none"
            >
              <Search className="h-3.5 w-3.5" aria-hidden />
              <span>Pretraga</span>
              <kbd className="pointer-events-none ml-1 hidden h-5 select-none items-center gap-1 rounded border border-primary-line bg-primary/30 px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                <span className="text-xs">⌘</span>K
              </kbd>
            </button>
            <div className="flex items-center gap-2">
              <LanguageSwitcher variant="ghost" className="border border-primary-line/60 text-primary-foreground hover:bg-white/10" />
            </div>
          </div>
        </Container>
      </div>

      <Container
        className={cn(
          "flex items-center justify-between gap-4 transition-[height] duration-200",
          scrolled ? "h-16" : "h-20",
        )}
      >
        <Logo invert />

        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList className="gap-1">
            {mainNav.map((item) => (
              <NavigationMenuItem key={item.label}>
                {item.children || item.groups ? (
                  <>
                    <NavigationMenuTrigger className="bg-transparent text-primary-foreground/85 hover:bg-white/10 hover:text-primary-foreground focus:bg-white/10 focus:text-primary-foreground data-[active]:bg-white/10 data-[state=open]:bg-white/10">
                      {item.label}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      {item.groups ? (
                        <div className="w-[850px] p-0 border border-border overflow-hidden rounded-xl shadow-overlay bg-popover">
                          {item.megamenuTopBanner && (
                            <div className="relative p-8 h-[165px] flex flex-col justify-center overflow-hidden bg-[#021b11] group">
                              <img
                                src={item.megamenuTopBanner.image}
                                alt={item.megamenuTopBanner.title}
                                fetchPriority="low"
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover object-center opacity-40 group-hover:scale-105 transition-transform duration-700 ease-out"
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-[#021b11]/95 via-[#04281a]/85 to-[#021b11]/40" />
                              <div className="relative z-10 flex items-center justify-between gap-6">
                                <div>
                                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent mb-1.5">
                                    <span aria-hidden className="inline-block h-3 w-1 -skew-x-[30deg] bg-accent shrink-0" />
                                    Centar za izlagače
                                  </div>
                                  <h3 className="text-2xl font-bold text-white uppercase tracking-wider font-display">{item.megamenuTopBanner.title}</h3>
                                  <p className="mt-1 text-xs font-medium text-white/80 max-w-md leading-relaxed">
                                    {item.megamenuTopBanner.description}
                                  </p>
                                </div>
                                <NavigationMenuLink asChild>
                                  <Link
                                    to={item.megamenuTopBanner.button.to}
                                    className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-accent-foreground shadow-md transition-all hover:bg-accent/90 shrink-0"
                                  >
                                    <span className="mr-1.5 font-bold">→</span> {item.megamenuTopBanner.button.label}
                                  </Link>
                                </NavigationMenuLink>
                              </div>
                            </div>
                          )}
                          <div className="p-8 grid grid-cols-3 gap-8">
                            {item.groups.map((group) => (
                              <div key={group.label}>
                                <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                  {group.label}
                                </h4>
                                <ul className="flex flex-col gap-3">
                                  {group.children.map((child) => (
                                    <li key={child.label}>
                                      <NavigationMenuLink asChild>
                                        <Link
                                          to={child.to}
                                          className="text-sm font-semibold text-foreground transition-colors hover:text-primary focus:text-primary"
                                        >
                                          {child.label}
                                        </Link>
                                      </NavigationMenuLink>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="grid w-[820px] grid-cols-[270px_1fr] p-0 border border-border overflow-hidden rounded-xl shadow-overlay bg-popover">
                          {/* Mega Menu Image & Description */}
                          {item.image && (
                            <div className="relative flex flex-col justify-end p-6 bg-[#021b11] overflow-hidden group">
                              <img
                                src={item.image}
                                alt={item.label}
                                fetchPriority="low"
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover object-center opacity-75 group-hover:scale-105 transition-transform duration-700 ease-out"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#021b11] via-[#04281a]/85 to-transparent" />
                              <div className="relative z-10 text-white space-y-2">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent/20 border border-accent/30 text-accent text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs">
                                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                                  Šumadija Sajam
                                </div>
                                <h3 className="text-xl font-bold font-display text-white tracking-tight">{item.label}</h3>
                                <p className="text-xs font-medium leading-relaxed text-white/80">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-col p-6 bg-popover">
                            {/* Links Grid */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                              {item.children?.map((child) => {
                                const childLabel =
                                  item.label === "Događaji" && child.to === "/dogadjaji/kalendar"
                                    ? `Kalendar ${activeYear}.`
                                    : child.label;
                                return (
                                  <NavigationMenuLink asChild key={child.label}>
                                    <Link
                                      to={child.to}
                                      className="group flex flex-col gap-1 rounded-sm p-3 transition-colors hover:bg-surface focus:bg-surface focus:outline-none"
                                    >
                                      <span className="text-sm font-semibold text-foreground group-hover:text-primary group-focus:text-primary">
                                        {childLabel}
                                      </span>
                                      {child.description && (
                                        <span className="text-xs text-muted-foreground line-clamp-2">
                                          {child.description}
                                        </span>
                                      )}
                                    </Link>
                                  </NavigationMenuLink>
                                );
                              })}
                            </div>

                            {/* Dynamic Upcoming Events inside "Događaji" Mega Menu */}
                            {item.label === "Događaji" && featuredNavEvents.length > 0 && (
                              <div className="mt-6 border-t border-border pt-4">
                                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                  Predstojeći događaji
                                </h4>
                                <ul className="grid gap-2">
                                  {featuredNavEvents.map((feat) => (
                                    <li key={feat.id}>
                                      <NavigationMenuLink asChild>
                                        <Link
                                          to="/dogadjaji/$slug"
                                          params={{ slug: feat.slug }}
                                          className="group flex items-center justify-between rounded-sm p-2 transition-colors hover:bg-surface focus:outline-none"
                                        >
                                          <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-12 shrink-0 text-center">
                                              <div className="text-sm font-bold text-foreground">
                                                {feat.startShort}
                                              </div>
                                              {feat.endShort && (
                                                <div className="text-[10px] text-muted-foreground">
                                                  - {feat.endShort}
                                                </div>
                                              )}
                                            </div>
                                            <div className="h-6 w-px bg-border shrink-0" />
                                            <div className="flex flex-col min-w-0">
                                              <span className="text-sm font-semibold text-foreground truncate group-hover:text-primary">
                                                {feat.title}
                                              </span>
                                              <span
                                                className={cn(
                                                  "inline-block w-fit rounded px-1.5 py-0.5 text-[9px] font-bold uppercase mt-1",
                                                  feat.isActive
                                                    ? "bg-accent text-accent-foreground"
                                                    : "bg-muted text-muted-foreground"
                                                )}
                                              >
                                                {feat.badge}
                                              </span>
                                            </div>
                                          </div>
                                        </Link>
                                      </NavigationMenuLink>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink asChild>
                    <Link
                      to={item.to}
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-primary-foreground/85 hover:bg-white/10 hover:text-primary-foreground focus:bg-white/10 focus:text-primary-foreground data-[active]:bg-white/10",
                      )}
                    >
                      {item.label}
                    </Link>
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex shrink-0 items-center gap-2">
          {headerConfig?.ctaButtonEnabled !== false && (
            <Link
              to={(headerConfig?.ctaButtonUrl || "/izlagaci/prijava") as any}
              className="hidden bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 md:inline-flex rounded-[var(--radius)]"
            >
              {headerConfig?.ctaButtonText || "Postanite izlagač"}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Otvori meni"
            className="grid h-11 w-11 place-items-center border border-primary-line rounded-lg hover:bg-white/10 active:scale-95 transition-all lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </Container>

      <MobileNavigationDrawer open={open} onClose={() => setOpen(false)} />

      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
