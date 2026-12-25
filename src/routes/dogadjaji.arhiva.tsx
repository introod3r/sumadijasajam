import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { EventCard } from "@/components/event/EventCard";
import { getEvents } from "@/lib/api/events";
import type { FairEvent, EventCategory } from "@/data/types";
import { CATEGORY_LABELS, sortByDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, Archive, Images, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Arhiva manifestacija — Šumadija sajam Kragujevac";
const DESC =
  "Pregled realizovanih sajamskih manifestacija Šumadija sajma u Kragujevcu iz prethodnih sezona sa fotogalerijama i izveštajima.";

export const Route = createFileRoute("/dogadjaji/arhiva")({
  loader: async ({ location }) => {
    const lang = (location.search as any)?.lang === "en" ? "en" : "sr-Latn";
    const events = await getEvents(lang);
    return events;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArchivePage,
});

function ArchivePage() {
  const allEvents = Route.useLoaderData();
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Extract realized / past events
  const pastEvents = useMemo(() => {
    const now = new Date();
    return allEvents.filter((e) => {
      if (e.status === "zavrsen" || (e.status as string) === "ARCHIVED" || e._translationStatus === "ARCHIVED") return true;
      if (e.endDate && new Date(e.endDate) < now) return true;
      return false;
    });
  }, [allEvents]);

  // Extract available years from past events
  const years = useMemo(() => {
    const set = new Set<string>();
    pastEvents.forEach((e) => {
      const year = e.startDate ? new Date(e.startDate).getFullYear().toString() : "";
      if (year) set.add(year);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [pastEvents]);

  // Extract available categories from past events
  const categories = useMemo(() => {
    const set = new Set<EventCategory>();
    pastEvents.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return Array.from(set);
  }, [pastEvents]);

  // Filtered and sorted past events
  const filteredEvents = useMemo(() => {
    let result = sortByDate(pastEvents).reverse(); // Most recent past first

    // Year filter
    if (selectedYear !== "ALL") {
      result = result.filter((e) => {
        const year = e.startDate ? new Date(e.startDate).getFullYear().toString() : "";
        return year === selectedYear;
      });
    }

    // Category filter
    if (selectedCategory !== "ALL") {
      result = result.filter((e) => e.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((e) => {
        const title = (e.title || "").toLowerCase();
        const excerpt = (e.excerpt || "").toLowerCase();
        return title.includes(q) || excerpt.includes(q);
      });
    }

    return result;
  }, [pastEvents, selectedYear, selectedCategory, searchQuery]);

  return (
    <>
      <PageHero
        label="Arhiva i Realizacija"
        title="Arhiva manifestacija"
        description={DESC}
        image={venueExterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Događaji", to: "/dogadjaji" },
          { label: "Arhiva" },
        ]}
        aside={
          <div className="text-right">
            <span className="block font-display text-6xl font-bold leading-none">
              {pastEvents.length}
            </span>
            <span className="label-caps mt-2 block text-primary-foreground/60">
              realizovanih sajmova
            </span>
          </div>
        }
      />

      <Section>
        {/* Navigation / Switch to Active Events */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 mb-8">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs gap-1.5 font-medium border-accent/40 text-accent">
              <Archive className="h-3.5 w-3.5" />
              Arhivirani programi
            </Badge>
            <span className="text-xs text-muted-foreground">
              Prikazano: {filteredEvents.length} manifestacija
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm" className="gap-2 text-xs">
              <Link to="/galerija">
                <Images className="h-3.5 w-3.5 text-accent" />
                Fotogalerije sa sajmova
              </Link>
            </Button>
            <Button asChild size="sm" className="gap-2 text-xs shadow-sm">
              <Link to="/dogadjaji">
                Aktuelni program <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Filters Bar: Years, Categories and Search */}
        <div className="space-y-4 mb-10">
          {/* Year Filter Chips */}
          {years.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Sezona:
              </span>
              <button
                type="button"
                onClick={() => setSelectedYear("ALL")}
                className={cn(
                  "label-caps border px-3.5 py-1.5 rounded-lg text-xs transition-all",
                  selectedYear === "ALL"
                    ? "border-primary bg-primary text-primary-foreground font-semibold"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                )}
              >
                Sve sezone ({pastEvents.length})
              </button>
              {years.map((y) => {
                const count = pastEvents.filter(
                  (e) => e.startDate && new Date(e.startDate).getFullYear().toString() === y
                ).length;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setSelectedYear(y)}
                    className={cn(
                      "label-caps border px-3.5 py-1.5 rounded-lg text-xs transition-all",
                      selectedYear === y
                        ? "border-primary bg-primary text-primary-foreground font-semibold"
                        : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                    )}
                  >
                    {y}. ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Category Filter Chips & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={cn(
                  "label-caps border px-3 py-1 rounded-md text-xs transition-colors",
                  selectedCategory === "ALL"
                    ? "border-accent bg-accent text-accent-foreground font-medium"
                    : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                Sve kategorije
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCategory(c)}
                  className={cn(
                    "label-caps border px-3 py-1 rounded-md text-xs transition-colors",
                    selectedCategory === c
                      ? "border-accent bg-accent text-accent-foreground font-medium"
                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {CATEGORY_LABELS[c] || c}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Pretraži arhivu po nazivu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed p-12 text-center bg-card/40 space-y-4 max-w-lg mx-auto">
            <div className="h-12 w-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
              <Archive className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold font-display text-foreground">
                Nema manifestacija za izabrane filtere
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {searchQuery
                  ? "Pokušajte sa drugačijim pojmom za pretragu ili poništite filtere."
                  : "Nema zabeleženih završenih manifestacija za ovu sezonu."}
              </p>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedYear("ALL");
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                }}
              >
                Poništi sve filtere
              </Button>
              <Button asChild size="sm">
                <Link to="/dogadjaji">Pogledaj tekući program</Link>
              </Button>
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
