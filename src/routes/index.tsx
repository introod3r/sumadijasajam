import { createFileRoute } from "@tanstack/react-router";
import { CalendarBand } from "@/components/home/CalendarBand";
import { Hero } from "@/components/home/Hero";
import { StatsBand } from "@/components/home/StatsBand";
import { UpcomingEvents } from "@/components/home/UpcomingEvents";
import { VenuePreview } from "@/components/home/VenuePreview";
import { events } from "@/data/events";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Šumadija sajam — sajamski i kongresni centar u Kragujevcu" },
      {
        name: "description",
        content:
          "Kalendar sajamskih manifestacija 2026, izlagački prostor, kongresne sale i usluge zakupa u Kragujevcu.",
      },
      { property: "og:title", content: "Šumadija sajam — Kragujevac" },
      {
        property: "og:description",
        content:
          "Sajamske manifestacije, izlagački i kongresni prostor u srcu Šumadije. Program za 2026. godinu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const hero = events.find((event) => event.featured) ?? events[0]!;
  const upcoming = events.slice(0, 4);

  return (
    <>
      <Hero event={hero} />
      <UpcomingEvents events={upcoming} />
      <CalendarBand events={events} />
      <VenuePreview />
      <StatsBand />
    </>
  );
}
