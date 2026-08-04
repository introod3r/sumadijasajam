import { createFileRoute } from "@tanstack/react-router";
import { CalendarBand } from "@/components/home/CalendarBand";
import { FeaturedFair } from "@/components/home/FeaturedFair";
import { Hero } from "@/components/home/Hero";
import { NewsPreview } from "@/components/home/NewsPreview";
import { Newsletter } from "@/components/home/Newsletter";
import { Partners } from "@/components/home/Partners";
import { StatsBand } from "@/components/home/StatsBand";
import { UpcomingEvents } from "@/components/home/UpcomingEvents";
import { VenuePreview } from "@/components/home/VenuePreview";
import { events, getFeaturedEvent, getUpcomingEvents } from "@/data/events";
import { news } from "@/data/news";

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
  const hero = getFeaturedEvent();
  const upcoming = getUpcomingEvents(4);
  const featured = getFeaturedEvent();
  const latestNews = news.slice(0, 3);

  return (
    <>
      <Hero event={hero} />
      <UpcomingEvents events={upcoming} />
      <CalendarBand events={events} />
      <FeaturedFair event={featured} />
      <VenuePreview />
      <StatsBand />
      <NewsPreview articles={latestNews} />
      <Partners />
      <Newsletter />
    </>
  );
}
