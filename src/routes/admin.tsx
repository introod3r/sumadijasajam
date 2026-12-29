import { createFileRoute, Outlet, redirect, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  CalendarDays,
  Newspaper,
  Settings,
  LogOut,
  Files,
  Clock,
  RefreshCw,
  Palette,
  Inbox,
  IdCard,
  FileText,
  Presentation,
  ClipboardList,
  PackageCheck,
  SlidersHorizontal,
  FolderOpen,
  Images,
  Handshake,
  UserCog,
  History,
  ExternalLink,
  Sun,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { clearAdminSession, getAdminSession, useAdminAuth, useSessionCountdown } from "@/lib/auth/adminAuth";
import { useCmsTheme } from "@/lib/theme/useCmsTheme";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    // Enforce real Supabase Auth session + local inactivity session on client
    if (typeof window !== "undefined") {
      const adminSession = getAdminSession();
      const { data } = await supabase.auth.getSession();
      if (!adminSession || !data.session) {
        clearAdminSession();
        throw redirect({ to: "/login" });
      }
    }
  },
  head: () => ({
    meta: [
      { title: "CMS — Šumadija sajam" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

interface MenuItem {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  badge?: string;
}

const menuGroups: { label: string; items: MenuItem[] }[] = [
  {
    label: "Pregled",
    items: [
      { name: "Nadzorna ploča", href: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    label: "Sadržaj sajta",
    items: [
      { name: "Hero kampanje", href: "/admin/hero", icon: Presentation },
      { name: "Događaji i sajmovi", href: "/admin/events", icon: CalendarDays },
      { name: "Vesti i saopštenja", href: "/admin/news", icon: Newspaper },
      { name: "Stranice", href: "/admin/pages", icon: Files },
      { name: "Javna dokumentacija", href: "/admin/documents", icon: FileText },
    ],
  },
  {
    label: "Izlagači i posetioci",
    items: [
      { name: "Prijave izlagača", href: "/admin/exhibitors", icon: ClipboardList },
      { name: "Promo i katalog materijali", href: "/admin/promo-materials", icon: PackageCheck },
      { name: "B2B i press akreditacije", href: "/admin/accreditations", icon: IdCard },
      { name: "Upiti i newsletter", href: "/admin/inquiries", icon: Inbox },
      { name: "Podešavanja prijave", href: "/admin/exhibitors/settings", icon: SlidersHorizontal },
    ],
  },
  {
    label: "Mediji i brend",
    items: [
      { name: "Medijska biblioteka (S3)", href: "/admin/media", icon: FolderOpen },
      { name: "Foto galerije", href: "/admin/gallery", icon: Images },
      { name: "Partneri i pokrovitelji", href: "/admin/partners", icon: Handshake },
    ],
  },
  {
    label: "Izgled i alati",
    items: [
      { name: "Prilagodi temu", href: "/admin/theme", icon: Palette },
    ],
  },
  {
    label: "Sistem",
    items: [
      { name: "Korisnici i uloge", href: "/admin/users", icon: UserCog },
      { name: "Dnevnik aktivnosti", href: "/admin/audit-logs", icon: History },
      { name: "Opšta podešavanja", href: "/admin/settings", icon: Settings },
    ],
  },
];

const ALL_MENU_ITEMS = menuGroups.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.label }))
);

function getActiveSectionLabel(pathname: string): { group: string; name: string } {
  const exact = ALL_MENU_ITEMS.find((i) => i.href === pathname);
  if (exact) return { group: exact.group, name: exact.name };

  // Prefer longest prefix match (so /admin/exhibitors/settings wins over /admin/exhibitors)
  const prefixMatches = ALL_MENU_ITEMS.filter(
    (i) => i.href !== "/admin" && pathname.startsWith(i.href + "/")
  ).sort((a, b) => b.href.length - a.href.length);

  if (prefixMatches[0]) {
    return { group: prefixMatches[0].group, name: prefixMatches[0].name };
  }

  return { group: "Pregled", name: "Nadzorna ploča" };
}

function AdminCountdownText() {
  const remainingSeconds = useSessionCountdown();
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  return <>{`${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`}</>;
}

function AdminLayout() {
  const { user, logout, resetTimer } = useAdminAuth();
  const { isDarkMode, toggleTheme } = useCmsTheme("dark");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeCrumb = getActiveSectionLabel(pathname);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      const localSession = getAdminSession();
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (!localSession || !data.session) {
        clearAdminSession();
        navigate({ to: "/login", replace: true });
        return;
      }
      setAuthReady(true);
    };
    checkAuth();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      if (!sbSession) {
        clearAdminSession();
        navigate({ to: "/login", replace: true });
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [navigate]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Provera administratorske sesije...
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b px-4 py-3.5">
          <Link to="/admin" className="block group">
            <div className="font-display font-bold text-base tracking-tight flex items-center gap-2">
              <span className="h-6 w-6 rounded bg-accent text-accent-foreground text-xs font-black grid place-items-center shrink-0">
                Š
              </span>
              <span className="truncate group-hover:text-accent transition-colors">
                Šumadija sajam CMS
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5 pl-8">
              Administracija portala
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent className="gap-1 py-2">
          {menuGroups.map((group) => (
            <SidebarGroup key={group.label} className="py-1.5">
              <SidebarGroupLabel className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/80">
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild tooltip={item.name}>
                        <Link
                          to={item.href}
                          activeProps={{
                            className:
                              "bg-sidebar-accent text-sidebar-accent-foreground font-medium",
                          }}
                          activeOptions={{
                            exact:
                              item.href === "/admin" ||
                              item.href === "/admin/exhibitors",
                          }}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{item.name}</span>
                          </span>
                          {item.badge && (
                            <Badge
                              variant="outline"
                              className="text-[9px] px-1.5 py-0 leading-4 font-semibold border-amber-500/40 text-amber-600 dark:text-amber-400 shrink-0"
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="border-t p-3 space-y-2">
          <div className="rounded-lg bg-muted/50 p-2.5 space-y-1.5 border">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-medium text-foreground truncate">
                {user?.name || "Administrator"}
              </span>
              <span className="text-[10px] text-muted-foreground shrink-0">
                {user?.role || "Admin"}
              </span>
            </div>

            <button
              type="button"
              onClick={resetTimer}
              className="w-full flex items-center justify-between text-[11px] font-mono text-muted-foreground hover:text-foreground p-1 rounded bg-background border transition-colors cursor-pointer"
              title="Automatski logout nakon 20 min neaktivnosti. Kliknite da resetujete tajmer."
            >
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-accent" />
                <span>Sesija:</span>
              </span>
              <span className="font-semibold text-foreground flex items-center gap-1">
                <AdminCountdownText />
                <RefreshCw className="h-2.5 w-2.5 opacity-50" />
              </span>
            </button>
          </div>

          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 border-border"
            onClick={() => logout(false)}
          >
            <LogOut className="h-4 w-4" />
            Odjavi se
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 bg-background/95 backdrop-blur-sm">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
              <span>{activeCrumb.group}</span>
              <span>/</span>
              <span className="font-semibold text-foreground truncate">{activeCrumb.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={resetTimer}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-muted/60 hover:bg-muted border text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Kliknite da produžite sesiju za 20 minuta"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <Clock className="h-3.5 w-3.5 text-accent" />
              <span>
                Ističe za: <AdminCountdownText />
              </span>
              <RefreshCw className="h-3 w-3 opacity-40 ml-0.5" />
            </button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="h-8 w-8 p-0 cursor-pointer shrink-0"
              title={isDarkMode ? "Prebaci CMS na svetlu temu" : "Prebaci CMS na tamnu temu"}
              aria-label={isDarkMode ? "Prebaci CMS na svetlu temu" : "Prebaci CMS na tamnu temu"}
            >
              {isDarkMode ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </Button>

            <Button variant="outline" asChild size="sm" className="text-xs gap-1.5">
              <Link to="/">
                <span className="hidden sm:inline">Pregledaj sajt</span>
                <span className="sm:hidden">Sajt</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            </Button>
          </div>
        </header>
        <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto bg-muted/20">
          <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
