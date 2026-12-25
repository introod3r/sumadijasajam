import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { EventCard } from "@/components/event/EventCard";
import { getEvents } from "@/lib/api/events";
import type { EventCategory } from "@/data/types";
import { CATEGORY_LABELS, sortByDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Predstojeće manifestacije — Šumadija sajam Kragujevac";
const DESC =
  "Kompletan program sajamskih manifestacija Šumadija sajma u Kragujevcu: poljoprivreda, privreda, automobilizam, obrazovanje i kongresni skupovi.";

export const Route = createFileRoute("/dogadjaji/")({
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
  loader: ({ location }) => {
    const lang = (location.search as any)?.lang === 'en' ? 'en' : 'sr-Latn';
    return getEvents(lang);
  },
  component: Page,
});

function Page() {
  const events = Route.useLoaderData();
  const [active, setActive] = useState<EventCategory | "sve">("sve");

  const upcomingEvents = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0]!;
    return events.filter(e => e.status !== "zavrsen" && e.endDate >= todayStr);
  }, [events]);

  const activeYear = upcomingEvents[0]?.startDate?.slice(0, 4) || String(new Date().getFullYear());

  const categories = useMemo(() => {
    const set = new Set(upcomingEvents.map((e) => e.category));
    return Array.from(set) as EventCategory[];
  }, [upcomingEvents]);

  const list = useMemo(() => {
    const sorted = sortByDate(upcomingEvents);
    return active === "sve" ? sorted : sorted.filter((e) => e.category === active);
  }, [active, upcomingEvents]);

  return (
    <>
      <PageHero
        label="Program"
        title={`Manifestacije ${activeYear}.`}
        description={DESC}
        image={venueExterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Događaji" }]}
        aside={
          <div className="text-right">
            <span className="block font-display text-6xl font-bold leading-none">
              {upcomingEvents.length}
            </span>
            <span className="label-caps mt-2 block text-primary-foreground/60">manifestacija</span>
          </div>
        }
      />

      <Section>
        <div className="flex flex-wrap items-center gap-2 border-b pb-6">
          <FilterChip active={active === "sve"} onClick={() => setActive("sve")}>
            Sve
          </FilterChip>
          {categories.map((c) => (
            <FilterChip key={c} active={active === c} onClick={() => setActive(c)}>
              {CATEGORY_LABELS[c]}
            </FilterChip>
          ))}
        </div>

        <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {list.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {list.length === 0 ? (
          <p className="text-muted-foreground mt-10">
            Za izabranu kategoriju trenutno nema najavljenih manifestacija.
          </p>
        ) : null}

        <div className="mt-14 border-t pt-8 text-center">
          <Link to="/dogadjaji/arhiva" className="text-muted-foreground hover:text-accent transition-colors underline underline-offset-4">
            Pregledaj završene događaje u Arhivi
          </Link>
        </div>
      </Section>
    </>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "label-caps border px-4 py-2.5 transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
