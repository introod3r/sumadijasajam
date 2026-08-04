import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { events } from "@/data/events";
import type { FairEvent } from "@/data/types";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  dayRange,
  monthLong,
  sortByDate,
} from "@/lib/format";
import hallInterior from "@/assets/hall-interior.jpg";

const TITLE = "Kalendar manifestacija 2026 — Šumadija sajam";
const DESC =
  "Hronološki pregled svih sajamskih i kongresnih manifestacija Šumadija sajma u Kragujevcu tokom 2026. godine.";

export const Route = createFileRoute("/dogadjaji/kalendar")({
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
  component: Page,
});

function Page() {
  const groups = new Map<string, FairEvent[]>();
  for (const e of sortByDate(events)) {
    const key = e.startDate.slice(0, 7);
    const list = groups.get(key) ?? [];
    list.push(e);
    groups.set(key, list);
  }

  return (
    <>
      <PageHero
        label="Godišnji pregled"
        title="Kalendar 2026."
        description={DESC}
        image={hallInterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Događaji", to: "/dogadjaji" },
          { label: "Kalendar" },
        ]}
      />

      <Section>
        <div className="space-y-16">
          {Array.from(groups.entries()).map(([key, list]) => (
            <div key={key} className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
              <div className="md:sticky md:top-28 md:self-start">
                <h2 className="font-display text-h3 capitalize">{monthLong(`${key}-01`)}</h2>
                <p className="label-caps text-muted-foreground mt-2">{key.slice(0, 4)}.</p>
              </div>
              <ul className="divide-y border-t">
                {list.map((event) => (
                  <li key={event.id}>
                    <Link
                      to="/dogadjaji/$slug"
                      params={{ slug: event.slug }}
                      className="group grid gap-3 py-6 transition-colors hover:bg-surface sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
                    >
                      <span className="font-display text-2xl font-bold leading-none text-primary">
                        {dayRange(event.startDate, event.endDate)}
                      </span>
                      <span className="min-w-0">
                        <span className="font-display block text-lg font-semibold group-hover:text-accent">
                          {event.title}
                        </span>
                        <span className="text-muted-foreground mt-1 block text-sm">
                          {CATEGORY_LABELS[event.category]} · {event.hall}
                        </span>
                      </span>
                      <span className="label-caps text-muted-foreground">
                        {STATUS_LABELS[event.status]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
