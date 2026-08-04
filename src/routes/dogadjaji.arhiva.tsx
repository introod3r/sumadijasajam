import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { EventCard } from "@/components/event/EventCard";
import { events } from "@/data/events";
import { sortByDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Arhiva manifestacija — Šumadija sajam Kragujevac";
const DESC =
  "Pregled realizovanih sajamskih manifestacija Šumadija sajma u Kragujevcu iz prethodnih ciklusa.";

export const Route = createFileRoute("/dogadjaji/arhiva")({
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
  const past = sortByDate(events)
    .filter((e) => e.status === "zavrsen")
    .reverse();

  return (
    <>
      <PageHero
        label="Realizovano"
        title="Arhiva manifestacija"
        description={DESC}
        image={venueExterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Događaji", to: "/dogadjaji" },
          { label: "Arhiva" },
        ]}
      />

      <Section>
        {past.length > 0 ? (
          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {past.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="measure">
            <h2 className="text-h3">Arhiva se popunjava</h2>
            <p className="text-muted-foreground text-body-lg mt-4">
              Manifestacije iz tekućeg ciklusa još uvek su u najavi. Nakon realizacije, izveštaji i
              galerije biće dostupni na ovoj stranici.
            </p>
            <Button asChild className="mt-8">
              <Link to="/dogadjaji">Aktuelni program</Link>
            </Button>
          </div>
        )}
      </Section>
    </>
  );
}
