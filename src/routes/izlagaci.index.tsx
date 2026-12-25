import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, PencilLine, Box, Truck, Target, Phone, FileText, Calendar, Cuboid, PlugZap, Tv, ShieldCheck, CarFront, Anchor, BadgeCheck, Megaphone, Download } from "lucide-react";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event/EventCard";
import { getUpcomingEvents } from "@/data/events";
import { sortByDate } from "@/lib/format";
import { getNews } from "@/lib/api/news";
import { getPageBySlug } from "@/lib/api/pages";
import { getFullMediaUrl } from "@/lib/api/storage";
import { getPublicDocuments, PublicDocument } from "@/lib/api/publicDocuments";
import { cn } from "@/lib/utils";
import hallInterior from "@/assets/hall-interior.jpg";

export const Route = createFileRoute("/izlagaci/")({
  loader: async () => {
    const [news, page, documents] = await Promise.all([
      getNews('sr-Latn', 3),
      getPageBySlug("izlagaci", "sr-Latn"),
      getPublicDocuments({ category: "Prijave i obrasci za izlagače", onlyActive: true })
    ]);
    return { news, page, documents };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || "Centar za izlagače — Šumadija sajam Kragujevac";
    const desc = loaderData?.page?.translation?.seo_metadata?.description || "Sve što vam je potrebno za uspešan nastup na sajmu. Prijava, uređenje, logistika i promocija.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: Page,
});

const QUICK_ACTIONS = [
  { label: "Prijavite nastup", desc: "Uslovi, formulari i rokovi prijave.", to: "/izlagaci/prijava", icon: PencilLine },
  { label: "Pripremite štand", desc: "Uređenje, priključci, AV i bezbednost.", to: "/izlagaci/oprema", icon: Box },
  { label: "Logistika i transport", desc: "Špediteri, parking i pristup sajmu.", to: "/izlagaci/logistika", icon: Truck },
  { label: "Promovišite nastup", desc: "Brendiranje, marketing i PR usluge.", to: "/izlagaci/reklame", icon: Target },
];

const KEY_INFO_LINKS = [
  { label: "Proces prijave", desc: "Formulari, uslovi i uslovi učešća.", to: "/izlagaci/prijava", icon: FileText },
  { label: "Predstojeći sajmovi", desc: "Datumi, teme i rokovi po sajmovima.", to: "/dogadjaji", icon: Calendar },
  { label: "Dizajn štanda", desc: "Planiranje prostora i pravila uređenja.", to: "/izlagaci/uredjenje", icon: Cuboid },
  { label: "Priključci (struja/voda)", desc: "Struja, voda i internet priključci.", to: "/izlagaci/prikljucci", icon: PlugZap },
  { label: "Audio/Video oprema", desc: "Ekrani, zvuk, projektori i podrška.", to: "/izlagaci/av-oprema", icon: Tv },
  { label: "Bezbednost i osiguranje", desc: "Obezbeđenje štanda, pravila i pokriće.", to: "/izlagaci/bezbednost", icon: ShieldCheck },
  { label: "Zastupnici i špediteri", desc: "Logistički partneri i carinski propisi.", to: "/izlagaci/logistika", icon: Anchor },
  { label: "Parking za izlagače", desc: "Rezervisana parkirna mesta i kapije.", to: "/izlagaci/parking", icon: CarFront },
];

function Page() {
  const { news, page, documents } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Sve što vam treba za uspešan nastup na sajmu.";
  const pageDesc = translation?.seo_metadata?.description || "Prijavite se, pripremite štand, organizujte logistiku i promovišite nastup - sve na jednom mestu.";

  const upcoming = sortByDate(getUpcomingEvents()).slice(0, 3);
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);

  // Simple mock search functionality for quick links
  const searchResults = q.length > 1 
    ? KEY_INFO_LINKS.filter(l => 
        l.label.toLowerCase().includes(q.toLowerCase()) || 
        l.desc.toLowerCase().includes(q.toLowerCase())
      )
    : [];

  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-background">
        <div className="absolute top-0 right-0 w-full lg:w-[55%] h-full pointer-events-none select-none z-0">
          <img 
            src={hallInterior}
            alt="Sajam unutrašnjost"
            className="w-full h-full min-h-[300px] object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 lg:pr-[44%]">
          <nav className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-accent transition-colors">Početna</Link>
            <span>/</span>
            <span className="font-medium text-foreground">Izlagači</span>
          </nav>

          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent mb-4">
            <span aria-hidden className="inline-block h-3.5 w-1.5 -skew-x-[30deg] bg-accent shrink-0"></span>
            Centar za izlagače
          </p>

          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight text-foreground max-w-xl">
            {pageTitle}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-xl">
            {pageDesc}
          </p>

          {/* Search Bar */}
          <div className="mt-10 max-w-md relative">
            <div className="flex items-center rounded-xl border border-border bg-surface shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-accent transition-all">
              <Search className="text-muted-foreground w-5 h-5 ml-4 shrink-0" />
              <input 
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 200)}
                placeholder="Pretražite - prijava, štand, parking…"
                className="flex-1 px-3 py-4 text-sm bg-transparent outline-none border-none focus:ring-0"
              />
              <Button type="button" size="lg" className="rounded-none px-6">
                <Search className="w-5 h-5" />
              </Button>
            </div>

            {focused && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-surface shadow-lg border border-border overflow-hidden z-20 max-h-64 overflow-y-auto">
                <ul className="divide-y divide-border">
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <Link 
                          to={item.to}
                          className="flex items-center gap-3 px-4 py-3 text-left hover:bg-accent/5 transition-colors"
                        >
                          <Icon className="text-accent w-4 h-4 shrink-0" />
                          <span className="text-foreground text-sm font-medium">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <Section className="bg-background pt-8 pb-16">
        
        {/* Šta želite da uradite? */}
        <div className="mb-16">
          <h2 className="text-xl font-extrabold text-foreground mb-6">Šta želite da uradite?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-5 hover:border-accent/50 hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                >
                  <Icon className="text-accent h-8 w-8" />
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-foreground leading-snug">{action.label}</p>
                    <p className="text-sm text-muted-foreground mt-1 leading-snug">{action.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Ključne informacije */}
        <div className="mb-16">
          <h2 className="text-xl font-extrabold text-foreground mb-6 flex items-center gap-2">
            <span aria-hidden className="inline-block h-4 w-1.5 -skew-x-[30deg] bg-accent shrink-0"></span>
            Ključne informacije za izlagače
          </h2>
          
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-surface overflow-hidden">
              <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
                <div className="divide-y divide-border">
                  {KEY_INFO_LINKS.slice(0, 4).map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.to} to={item.to} className="group flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors">
                        <Icon className="text-accent w-5 h-5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
                <div className="divide-y divide-border">
                  {KEY_INFO_LINKS.slice(4).map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.to} to={item.to} className="group flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors">
                        <Icon className="text-accent w-5 h-5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-accent/5 p-6 flex flex-col gap-4">
              <p className="text-xs font-bold uppercase tracking-wider text-accent">Saveti za izlagače</p>
              <ul className="space-y-3 flex-1 text-sm text-foreground">
                <li className="flex items-start gap-2.5">
                  <BadgeCheck className="text-accent w-4 h-4 mt-0.5 shrink-0" />
                  Prijavite se na vreme - rokovi se razlikuju po sajmu i brzo se popunjavaju.
                </li>
                <li className="flex items-start gap-2.5">
                  <BadgeCheck className="text-accent w-4 h-4 mt-0.5 shrink-0" />
                  Naručite priključke i AV opremu na vreme.
                </li>
                <li className="flex items-start gap-2.5">
                  <BadgeCheck className="text-accent w-4 h-4 mt-0.5 shrink-0" />
                  Koristite naše reklamne usluge za veću vidljivost.
                </li>
                <li className="flex items-start gap-2.5">
                  <BadgeCheck className="text-accent w-4 h-4 mt-0.5 shrink-0" />
                  Ponesite štampane materijale i uzorke na štand.
                </li>
              </ul>
              <Button asChild className="w-full mt-4">
                <Link to="/izlagaci/prijava">Počnite prijavu</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Zvanični formulari i PDF prijavna dokumentacija */}
        <div id="prijavni-obrasci" className="mb-16 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent mb-2">
                <span aria-hidden className="inline-block h-3.5 w-1.5 -skew-x-[30deg] bg-accent shrink-0"></span>
                Dokumentacija za preuzimanje
              </p>
              <h2 className="text-2xl font-extrabold text-foreground">
                Zvanični prijavni formulari i pravilnici (PDF)
              </h2>
            </div>
            <Link
              to="/javna-dokumentacija"
              className="text-sm font-semibold text-accent hover:underline inline-flex items-center gap-1.5 shrink-0"
            >
              Sva javna akta i nabavke
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {documents && documents.length > 0 ? (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between hover:border-accent/40 hover:shadow-md transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                        <FileText className="h-5 w-5" />
                      </div>
                      {doc.file_size && (
                        <span className="text-[11px] font-mono text-muted-foreground bg-background px-2 py-0.5 rounded-md border border-border">
                          {doc.file_size}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-foreground group-hover:text-accent transition-colors line-clamp-2">
                      {doc.title}
                    </h3>
                    {doc.description && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                        {doc.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(doc.publication_date).toLocaleDateString('sr-RS')}
                    </span>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 text-xs font-semibold hover:bg-accent hover:text-white"
                    >
                      <a href={doc.file_url} target="_blank" rel="noopener noreferrer" download>
                        <Download className="h-3.5 w-3.5" />
                        Preuzmi
                      </a>
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground text-sm">
                Trenutno nema objavljenih obrazaca u ovoj kategoriji.
              </div>
            )}
          </div>

          <div className="mt-4 rounded-xl bg-accent/5 border border-accent/20 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-accent shrink-0" />
              <span>
                Popunjene i overene PDF formulare pošaljite na{" "}
                <a href="mailto:info@sumadijasajam.rs" className="text-foreground font-semibold hover:underline">
                  info@sumadijasajam.rs
                </a>
                , ili iskoristite brzu elektronsku prijavu online.
              </span>
            </div>
            <Button asChild size="sm" className="shrink-0 font-bold h-8 text-xs">
              <Link to="/izlagaci/prijava">Elektronska prijava online</Link>
            </Button>
          </div>
        </div>

        {/* Predstojeći sajmovi i Vesti */}
        <div className="grid lg:grid-cols-5 gap-8 mb-16">
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
                <span aria-hidden className="inline-block h-4 w-1.5 -skew-x-[30deg] bg-accent shrink-0"></span>
                Predstojeći sajmovi
              </h2>
              <Link to="/dogadjaji" className="text-sm font-bold text-accent hover:underline">
                Pogledaj sve
              </Link>
            </div>
            <div className="grid gap-4">
              {upcoming.map((event) => (
                <div key={event.id} className="bg-surface rounded-xl border border-border p-4 hover:shadow-md transition-all">
                  <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                    <div className="shrink-0 rounded-xl text-center px-4 py-3 bg-background border border-border min-w-[80px]">
                      <p className="text-lg font-extrabold text-foreground leading-none">
                        {new Date(event.startDate).toLocaleDateString('sr-RS', { day: '2-digit', month: '2-digit' })}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        - {new Date(event.endDate).toLocaleDateString('sr-RS', { day: '2-digit', month: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex-1">
                      <Link to="/dogadjaji" className="font-bold text-lg text-foreground hover:text-accent transition-colors line-clamp-1">
                        {event.title}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
                <span aria-hidden className="inline-block h-4 w-1.5 -skew-x-[30deg] bg-accent shrink-0"></span>
                Vesti
              </h2>
              <Link to="/vesti" className="text-sm font-bold text-accent hover:underline">
                Sve vesti
              </Link>
            </div>
            <ul className="rounded-2xl border border-border bg-surface overflow-hidden divide-y divide-border">
              {news.map((item) => (
                <li key={item.id}>
                  <Link to="/vesti/$slug" params={{ slug: item.slug }} className="group flex items-start gap-4 p-4 hover:bg-accent/5 transition-colors">
                    {item.image ? (
                      <img 
                        src={getFullMediaUrl(item.image)} 
                        alt={item.title} 
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-border"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                        <Megaphone className="w-6 h-6 text-accent" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(item.publishedAt).toLocaleDateString('sr-RS')}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Pomoć CTA */}
        <div className="rounded-2xl border border-border bg-surface px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="flex items-start gap-5 flex-1">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 border border-accent/20">
                <Phone className="text-accent w-6 h-6" />
              </div>
              <div>
                <p className="font-extrabold text-foreground text-lg">
                  Treba vam pomoć? Tu smo za vas.
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Pitanja o prijavi, štandu ili logistici - javite nam se bilo kada.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild variant="outline">
                <a href="mailto:info@sumadijasajam.rs">Pišite nam</a>
              </Button>
              <Button asChild>
                <Link to="/kontakt">Kontakt forma</Link>
              </Button>
            </div>
          </div>
        </div>

      </Section>
    </>
  );
}
