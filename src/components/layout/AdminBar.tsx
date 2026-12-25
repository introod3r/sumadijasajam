import { useState, useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useAdminAuth, useSessionCountdown } from "@/lib/auth/adminAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Files,
  CalendarDays,
  Newspaper,
  Images,
  Edit,
  Plus,
  Clock,
  LogOut,
  User,
  ChevronDown,
  Sparkles,
  RefreshCw,
  EyeOff,
  Globe,
  Palette
} from "lucide-react";
import { getEventBySlug } from "@/lib/api/events";
import { getArticleBySlug } from "@/lib/api/news";
import { getPageBySlug } from "@/lib/api/pages";

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function AdminBarMinimizedButton({ onExpand }: { onExpand: () => void }) {
  const remainingSeconds = useSessionCountdown();
  return (
    <button
      onClick={onExpand}
      className="fixed top-2 right-2 z-[99999] bg-neutral-900/90 text-white text-xs px-2.5 py-1.5 rounded-full shadow-lg border border-neutral-700 flex items-center gap-1.5 hover:bg-neutral-800 transition-all cursor-pointer backdrop-blur-md"
      title="Prikaži Admin Toolbar"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
      <span className="font-semibold font-mono">CMS Admin ({formatCountdown(remainingSeconds)})</span>
    </button>
  );
}

function AdminBarCountdownButton({ onReset }: { onReset: () => void }) {
  const remainingSeconds = useSessionCountdown();
  return (
    <button
      type="button"
      onClick={onReset}
      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono border transition-all cursor-pointer ${
        remainingSeconds < 180
          ? "bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse"
          : remainingSeconds < 300
          ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
          : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700"
      }`}
      title="Automatski logout nakon 20 min neaktivnosti. Kliknite da produžite sesiju za još 20 minuta."
    >
      <span className={`h-1.5 w-1.5 rounded-full ${
        remainingSeconds < 180 ? "bg-rose-500" : "bg-emerald-500"
      }`} />
      <Clock className="h-3 w-3 opacity-70" />
      <span>{formatCountdown(remainingSeconds)}</span>
      <RefreshCw className="h-2.5 w-2.5 opacity-50 ml-0.5" />
    </button>
  );
}

export function AdminBar() {
  const { isAuthenticated, user, logout, resetTimer } = useAdminAuth();
  const routerState = useRouterState();
  const [isMinimized, setIsMinimized] = useState(false);

  const pathname = routerState.location.pathname;

  // Local state for dynamically resolved entity details
  const [resolvedEditData, setResolvedEditData] = useState<{
    type: string;
    title: string;
    editTo: string;
    editLabel: string;
  }>({
    type: "Stranica",
    title: pathname,
    editTo: "/admin/pages",
    editLabel: "Uredi Stranicu",
  });

  // Dynamically resolve exact edit URL based on current frontend route
  useEffect(() => {
    if (!isAuthenticated || pathname.startsWith("/admin") || pathname === "/login") {
      return;
    }

    let isMounted = true;

    async function resolveContext() {
      // 1. Homepage
      if (pathname === "/") {
        if (isMounted) {
          setResolvedEditData({
            type: "Naslovna strana",
            title: "Početna (Hero sekcija)",
            editTo: "/admin/hero",
            editLabel: "Uredi Naslovnu",
          });
        }
        return;
      }

      // 2. Events (/dogadjaji/...)
      if (pathname.startsWith("/dogadjaji/")) {
        const slug = (pathname.replace("/dogadjaji/", "").split("?")[0] || "").split("#")[0] || "";
        if (slug === "arhiva" || slug === "kalendar") {
          if (isMounted) {
            setResolvedEditData({
              type: "Program manifestacija",
              title: slug === "arhiva" ? "Arhiva manifestacija" : "Kalendar događaja",
              editTo: "/admin/events",
              editLabel: "Upravljaj Događajima",
            });
          }
          return;
        }

        // Fetch single event to get its exact ID
        const event = await getEventBySlug(slug);
        if (isMounted) {
          const targetId = event?.id || slug;
          setResolvedEditData({
            type: "Događaj",
            title: event?.title || slug,
            editTo: `/admin/events/${targetId}`,
            editLabel: "Uredi Događaj",
          });
        }
        return;
      }

      if (pathname === "/dogadjaji") {
        if (isMounted) {
          setResolvedEditData({
            type: "Program manifestacija",
            title: "Svi Događaji 2026.",
            editTo: "/admin/events",
            editLabel: "Upravljaj Događajima",
          });
        }
        return;
      }

      // 3. News / Articles (/vesti/...)
      if (pathname.startsWith("/vesti/")) {
        const slug = (pathname.replace("/vesti/", "").split("?")[0] || "").split("#")[0] || "";
        const article = await getArticleBySlug(slug);
        if (isMounted) {
          const targetId = article?.id || slug;
          setResolvedEditData({
            type: "Vest / Članak",
            title: article?.title || slug,
            editTo: `/admin/news/${targetId}`,
            editLabel: "Uredi Vest",
          });
        }
        return;
      }

      if (pathname === "/vesti") {
        if (isMounted) {
          setResolvedEditData({
            type: "Vesti",
            title: "Sve vesti i saopštenja",
            editTo: "/admin/news",
            editLabel: "Upravljaj Vestima",
          });
        }
        return;
      }

      // 4. Gallery (/galerija)
      if (pathname.startsWith("/galerija")) {
        if (isMounted) {
          setResolvedEditData({
            type: "Multimedija",
            title: "Foto Galerija",
            editTo: "/admin/gallery",
            editLabel: "Uredi Foto Albume",
          });
        }
        return;
      }

      // 5. Exhibitor Registration (/izlagaci/prijava)
      if (pathname.startsWith("/izlagaci/prijava")) {
        if (isMounted) {
          setResolvedEditData({
            type: "Izlagači",
            title: "Prijava za izlaganje",
            editTo: "/admin/exhibitors/settings",
            editLabel: "Podešavanja Prijave",
          });
        }
        return;
      }

      // 6. Exhibitor Content Pages (/izlagaci/...)
      if (pathname.startsWith("/izlagaci/")) {
        const slug = (pathname.replace("/izlagaci/", "").split("?")[0] || "").split("#")[0] || "";
        const page = await getPageBySlug(slug);
        if (isMounted) {
          const targetId = page?.id || slug;
          setResolvedEditData({
            type: "Stranica",
            title: page?.translation?.title || `/izlagaci/${slug}`,
            editTo: `/admin/pages/${targetId}`,
            editLabel: "Uredi Stranicu",
          });
        }
        return;
      }

      // 7. General Dynamic Page
      const rawSlug = ((pathname.replace(/^\//, "").split("?")[0] || "").split("#")[0] || "").replace(/\//g, "-");
      const page = await getPageBySlug(rawSlug);
      if (isMounted) {
        const targetId = page?.id || rawSlug;
        setResolvedEditData({
          type: "Stranica",
          title: page?.translation?.title || pathname,
          editTo: page?.id ? `/admin/pages/${targetId}` : "/admin/pages",
          editLabel: "Uredi Stranicu",
        });
      }
    }

    resolveContext();

    return () => {
      isMounted = false;
    };
  }, [pathname, isAuthenticated]);

  // Don't render if not authenticated or inside /admin or /login
  if (!isAuthenticated || pathname.startsWith("/admin") || pathname === "/login") {
    return null;
  }

  if (isMinimized) {
    return <AdminBarMinimizedButton onExpand={() => setIsMinimized(false)} />;
  }

  return (
    <aside 
      aria-label="Administratorska traka" 
      className="sticky top-0 left-0 right-0 z-[99999] bg-neutral-950/95 backdrop-blur-md text-neutral-200 border-b border-neutral-800 text-xs shadow-md font-sans select-none"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-9 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        
        {/* Left Side: CMS Hub, Page Context & 1-Click Exact Edit Button */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* CMS Logo & Hub Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs font-semibold text-neutral-100 hover:text-white hover:bg-neutral-800/80 gap-1.5 rounded-md"
              >
                <div className="h-4 w-4 rounded bg-accent flex items-center justify-center text-accent-foreground font-black text-[10px]">
                  Š
                </div>
                <span>Šumadija Sajam CMS</span>
                <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-neutral-900 border-neutral-800 text-neutral-200 shadow-2xl">
              <DropdownMenuLabel className="text-xs text-neutral-400 font-normal">
                Administracija sistema
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-800" />
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin" className="flex items-center gap-2">
                  <LayoutDashboard className="h-3.5 w-3.5 text-accent" />
                  <span>Dashboard (Kontrolna tabla)</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/hero" className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                  <span>Hero kampanje</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/events" className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 text-amber-400" />
                  <span>Događaji i sajmovi</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/news" className="flex items-center gap-2">
                  <Newspaper className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Vesti i saopštenja</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/pages" className="flex items-center gap-2">
                  <Files className="h-3.5 w-3.5 text-sky-400" />
                  <span>Stranice</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/exhibitors" className="flex items-center gap-2">
                  <Plus className="h-3.5 w-3.5 text-orange-400" />
                  <span>Prijave izlagača</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/media" className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Medijska biblioteka</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/gallery" className="flex items-center gap-2">
                  <Images className="h-3.5 w-3.5 text-purple-400" />
                  <span>Foto galerije</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/theme" className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-pink-400" />
                  <span>Prilagodi temu</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="w-px h-4 bg-neutral-800 mx-0.5 hidden sm:block" />

          {/* Contextual Page Info Badge */}
          <div className="hidden md:flex items-center gap-1.5 text-neutral-300 font-mono text-[11px]">
            <span className="text-neutral-500">{resolvedEditData.type}:</span>
            <span className="font-semibold text-neutral-100 max-w-[200px] truncate" title={resolvedEditData.title}>
              {resolvedEditData.title}
            </span>
          </div>

          {/* 1-Click "Uredi Stranicu" Button - Client side SPA navigation */}
          <Button
            asChild
            size="sm"
            className="h-6 px-3 rounded text-xs gap-1.5 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold shadow-xs transition-transform active:scale-95 cursor-pointer"
            title={`Uredi ovu stranicu direktno u CMS-u (${resolvedEditData.editTo})`}
          >
            <Link to={resolvedEditData.editTo as any}>
              <Edit className="h-3 w-3" />
              <span>{resolvedEditData.editLabel}</span>
            </Link>
          </Button>

          {/* "+ Novo" Quick Create Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-xs text-neutral-300 hover:text-white hover:bg-neutral-800/80 gap-1 rounded"
              >
                <Plus className="h-3 w-3 text-accent" />
                <span className="hidden sm:inline">Novo</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 bg-neutral-900 border-neutral-800 text-neutral-200 shadow-2xl">
              <DropdownMenuLabel className="text-xs text-neutral-400">
                Kreiraj novo:
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-neutral-800" />
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/pages" className="flex items-center gap-2">
                  <Files className="h-3.5 w-3.5 text-sky-400" />
                  <span>Nova Stranica</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/events" className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5 text-amber-400" />
                  <span>Novi Događaj</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/news" className="flex items-center gap-2">
                  <Newspaper className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Nova Vest</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="hover:bg-neutral-800 focus:bg-neutral-800 cursor-pointer text-xs">
                <Link to="/admin/gallery" className="flex items-center gap-2">
                  <Images className="h-3.5 w-3.5 text-purple-400" />
                  <span>Novi Foto Album</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right Side: 20-min Countdown Timer, Admin Profile & Logout */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* 20-Minute Inactivity Countdown Indicator */}
          <AdminBarCountdownButton onReset={resetTimer} />

          {/* User badge */}
          <div className="hidden lg:flex items-center gap-1.5 text-neutral-300 text-[11px] bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
            <User className="h-3 w-3 text-accent" />
            <span className="font-medium text-neutral-200">{user?.name || "Administrator"}</span>
          </div>

          {/* Minimize bar button */}
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            className="text-neutral-500 hover:text-neutral-300 p-1 rounded hover:bg-neutral-800 transition-colors"
            title="Sakrij traku"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>

          {/* Logout Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout(false)}
            className="h-6 px-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 gap-1 rounded"
            title="Odjavi se iz CMS-a"
          >
            <LogOut className="h-3 w-3" />
            <span className="hidden sm:inline">Odjava</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
