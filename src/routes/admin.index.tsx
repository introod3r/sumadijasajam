import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  CalendarDays,
  Newspaper,
  Files,
  ShieldCheck,
  ArrowRight,
  Settings,
  ClipboardList,
  PackageCheck,
  IdCard,
  FileText,
  FolderOpen,
  Presentation,
  AlertTriangle,
  CheckCircle2,
  CalendarSync,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/")({
  loader: async () => {
    const todayStr = new Date().toISOString().split("T")[0]!;

    try {
      const [
        allEventsRes,
        upcomingEventsRes,
        publishedNewsRes,
        draftNewsRes,
        pagesRes,
        appsRes,
        newAppsRes,
        promoRes,
        accredRes,
        docsRes,
        mediaRes,
        contactRes,
        rentalRes,
        newsletterRes,
        activeHeroRes,
        nextEventRes,
      ] = await Promise.all([
        supabase.from("events").select("id", { count: "exact", head: true }),
        supabase
          .from("events")
          .select("id", { count: "exact", head: true })
          .neq("status", "zavrsen")
          .gte("end_date", todayStr),
        supabase
          .from("news_translations")
          .select("id", { count: "exact", head: true })
          .eq("language_code", "sr-Latn")
          .eq("status", "PUBLISHED"),
        supabase
          .from("news_translations")
          .select("id", { count: "exact", head: true })
          .eq("language_code", "sr-Latn")
          .eq("status", "DRAFT"),
        supabase.from("pages").select("id", { count: "exact", head: true }),
        supabase.from("exhibitor_applications").select("id", { count: "exact", head: true }),
        supabase
          .from("exhibitor_applications")
          .select("id", { count: "exact", head: true })
          .eq("status", "NEW"),
        supabase.from("exhibitor_promo_materials").select("id", { count: "exact", head: true }),
        supabase.from("visitor_accreditations").select("id", { count: "exact", head: true }),
        supabase.from("public_documents").select("id", { count: "exact", head: true }),
        supabase.from("media_assets").select("id", { count: "exact", head: true }),
        supabase.from("contact_inquiries").select("id", { count: "exact", head: true }),
        supabase.from("space_rental_inquiries").select("id", { count: "exact", head: true }),
        supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
        supabase
          .from("hero_campaigns")
          .select("id, auto_from_calendar, translations:hero_campaign_translations(title)")
          .eq("is_active", true)
          .limit(1)
          .maybeSingle(),
        supabase
          .from("events")
          .select("slug, start_date, end_date, translations:event_translations(title)")
          .neq("status", "zavrsen")
          .gte("end_date", todayStr)
          .order("start_date", { ascending: true })
          .limit(1)
          .maybeSingle(),
      ]);

      const dbConnected = !allEventsRes.error && !publishedNewsRes.error;
      const heroRow = activeHeroRes.data as any;
      const nextEvRow = nextEventRes.data as any;

      return {
        stats: {
          upcomingEvents: upcomingEventsRes.count ?? 0,
          allEvents: allEventsRes.count ?? 0,
          publishedNews: publishedNewsRes.count ?? 0,
          draftNews: draftNewsRes.count ?? 0,
          pages: pagesRes.count ?? 0,
          applications: appsRes.count ?? 0,
          newApplications: newAppsRes.count ?? 0,
          promoMaterials: promoRes.count ?? 0,
          accreditations: accredRes.count ?? 0,
          documents: docsRes.count ?? 0,
          mediaAssets: mediaRes.count ?? 0,
          inquiriesTotal: (contactRes.count ?? 0) + (rentalRes.count ?? 0),
          newsletterTotal: newsletterRes.count ?? 0,
        },
        health: {
          dbConnected,
          activeHeroTitle:
            heroRow?.translations?.[0]?.title || (heroRow ? "Aktivna kampanja" : null),
          activeHeroAutoSync: Boolean(heroRow?.auto_from_calendar),
          nextEventTitle: nextEvRow?.translations?.[0]?.title || null,
          nextEventStart: nextEvRow?.start_date || null,
        },
      };
    } catch (e) {
      console.error("Failed to load dashboard stats", e);
      return {
        stats: {
          upcomingEvents: 0,
          allEvents: 0,
          publishedNews: 0,
          draftNews: 0,
          pages: 0,
          applications: 0,
          newApplications: 0,
          promoMaterials: 0,
          accreditations: 0,
          documents: 0,
          mediaAssets: 0,
          inquiriesTotal: 0,
          newsletterTotal: 0,
        },
        health: {
          dbConnected: false,
          activeHeroTitle: null,
          activeHeroAutoSync: false,
          nextEventTitle: null,
          nextEventStart: null,
        },
      };
    }
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const { stats, health } = Route.useLoaderData();

  const kpiCards = [
    {
      label: "Predstojeći događaji",
      value: stats.upcomingEvents,
      sub: `Ukupno ${stats.allEvents} događaja u bazi`,
      icon: CalendarDays,
      accent: "text-accent",
      to: "/admin/events",
    },
    {
      label: "Objavljene vesti",
      value: stats.publishedNews,
      sub:
        stats.draftNews > 0
          ? `+${stats.draftNews} u draft statusu`
          : "Sve vesti su objavljene",
      icon: Newspaper,
      accent: "text-emerald-600",
      to: "/admin/news",
    },
    {
      label: "CMS stranice",
      value: stats.pages,
      sub: "Dinamičke i statičke stranice",
      icon: Files,
      accent: "text-blue-600",
      to: "/admin/pages",
    },
    {
      label: "Prijave izlagača",
      value: stats.applications,
      sub:
        stats.newApplications > 0
          ? `${stats.newApplications} novih za obradu`
          : "Nema novih prijava",
      icon: ClipboardList,
      accent: "text-amber-600",
      to: "/admin/exhibitors",
    },
    {
      label: "Promo materijali",
      value: stats.promoMaterials,
      sub: "Logotipi i katalog dostave",
      icon: PackageCheck,
      accent: "text-purple-600",
      to: "/admin/promo-materials",
    },
    {
      label: "B2B i akreditacije",
      value: stats.accreditations,
      sub: "Medijske i poslovne prijave",
      icon: IdCard,
      accent: "text-cyan-600",
      to: "/admin/accreditations",
    },
    {
      label: "Javna dokumenta",
      value: stats.documents,
      sub: "Nabavke, pozivi i odluke",
      icon: FileText,
      accent: "text-slate-600",
      to: "/admin/documents",
    },
    {
      label: "Indeksirani mediji",
      value: stats.mediaAssets,
      sub: "Zapisi u media_assets tabeli",
      icon: FolderOpen,
      accent: "text-indigo-600",
      to: "/admin/media",
    },
  ];

  const quickActions = [
    {
      label: "Hero kampanje",
      desc: health.activeHeroAutoSync
        ? "Auto-kalendar uključen"
        : "Uredi naslovni baner",
      icon: Presentation,
      to: "/admin/hero",
    },
    {
      label: "Događaji i sajmovi",
      desc: "Dodaj ili izmeni manifestaciju",
      icon: CalendarDays,
      to: "/admin/events",
    },
    {
      label: "Objavi vest",
      desc: "Najave, saopštenja i galerije",
      icon: Newspaper,
      to: "/admin/news",
    },
    {
      label: "Prijave izlagača",
      desc: "Pregled i obrada zahteva",
      icon: ClipboardList,
      to: "/admin/exhibitors",
    },
    {
      label: "Medijska biblioteka",
      desc: "Otpremanje i organizacija (MinIO S3)",
      icon: FolderOpen,
      to: "/admin/media",
    },
  ];

  return (
    <div className="space-y-8 pb-24">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Nadzorna ploča</h1>
          <p className="text-muted-foreground mt-1">
            Centralni pregled sadržaja, prijava izlagača i stanja portala Šumadija sajam.
          </p>
        </div>
        {health.nextEventTitle && (
          <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3.5 py-2 text-xs shadow-xs shrink-0">
            <CalendarSync className="h-4 w-4 text-emerald-600 shrink-0" />
            <span className="text-muted-foreground whitespace-nowrap">Sledeći sajam:</span>
            <strong className="text-foreground whitespace-nowrap">{health.nextEventTitle}</strong>
            {health.nextEventStart && (
              <Badge variant="outline" className="font-mono text-[10px] whitespace-nowrap shrink-0">
                {health.nextEventStart}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Lightweight KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <Link key={card.label} to={card.to as any} className="group">
            <Card className="h-full hover:border-accent/50 hover:shadow-md transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  {card.label}
                </CardTitle>
                <card.icon className={`h-4 w-4 ${card.accent}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-display font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Honest System Status */}
        <Card className="lg:col-span-4 border-border shadow-sm">
          <CardHeader className="pb-3 border-b bg-surface/50">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Sistemski status i napomene
            </CardTitle>
            <CardDescription>
              Stvarno stanje konekcije, hero sekcije i modula baze podataka.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-start gap-3">
              {health.dbConnected ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className="text-sm font-semibold">
                  {health.dbConnected
                    ? "Supabase baza je aktivna i povezana"
                    : "Problem u povezivanju sa Supabase bazom"}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Brojači na ovoj tabli koriste lagane SQL `HEAD` upite bez prenosa celog JSONB sadržaja.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarSync className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold">
                  Hero sekcija:{" "}
                  {health.activeHeroAutoSync
                    ? "Automatsko praćenje kalendara"
                    : health.activeHeroTitle || "Nema aktivne kampanje"}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {health.activeHeroAutoSync
                    ? "Naslovna strana automatski preuzima sliku, opis, termin i link od prve sledeće manifestacije."
                    : "Prikazuje se ručno definisana hero kampanja."}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Inbox className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold">
                  Upiti i newsletter: {stats.inquiriesTotal} poruka / {stats.newsletterTotal} pretplatnika
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Kontakt forma, zakup prostora i newsletter sada se automatski čuvaju u Supabase bazi.{" "}
                  <Link to="/admin/inquiries" className="text-accent hover:underline font-medium">
                    Otvori inbox
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  Preostale bezbednosne napomene pred produkciju
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Tabele <code className="font-mono">site_settings</code>,{" "}
                  <code className="font-mono">partners</code>,{" "}
                  <code className="font-mono">gallery_albums</code>,{" "}
                  <code className="font-mono">cms_categories</code> i upiti su aktivni u Supabase bazi. Pred produkciju aktivirajte obavezni Supabase Auth login, primenite{" "}
                  <code className="font-mono">supabase/hardening_pending_auth.sql</code> (uključujući RLS na{" "}
                  <code className="font-mono">public.media_assets</code>) i podesite MinIO env varijable.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t flex flex-wrap justify-end gap-2">
              <Button variant="outline" asChild size="sm">
                <Link to="/admin/audit-logs" className="gap-2">
                  Dnevnik aktivnosti
                </Link>
              </Button>
              <Button variant="outline" asChild size="sm">
                <Link to="/admin/settings" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Opšta podešavanja
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="lg:col-span-3 border-border shadow-sm">
          <CardHeader className="pb-3 border-b bg-surface/50">
            <CardTitle className="text-lg">Brze akcije</CardTitle>
            <CardDescription>Najčešće korišćeni moduli u svakodnevnom radu.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 pt-5">
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to as any}
                className="group flex items-center justify-between rounded-xl border p-3.5 hover:border-accent hover:bg-accent/5 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-surface group-hover:bg-accent/10 transition-colors shrink-0">
                    <action.icon className="h-4 w-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-none group-hover:text-accent transition-colors truncate">
                      {action.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{action.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-all group-hover:translate-x-1 shrink-0" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
