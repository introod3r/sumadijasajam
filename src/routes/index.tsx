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
import { getEvents, getFeaturedEvent, getUpcomingEvents } from "@/lib/api/events";
import { getNews } from "@/lib/api/news";
import { getActiveHero, resolveHeroCampaignWithEvent } from "@/lib/api/hero";
import { getPartners } from "@/lib/api/partners";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Šumadija sajam — sajamski i kongresni centar u Kragujevcu" },
      {
        name: "description",
        content:
          "Kalendar sajamskih manifestacija, izlagački prostor, kongresne sale i usluge zakupa u Kragujevcu.",
      },
      { property: "og:title", content: "Šumadija sajam — Kragujevac" },
      {
        property: "og:description",
        content:
          "Sajamske manifestacije, izlagački i kongresni prostor u srcu Šumadije. Aktuelni program događaja.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async () => {
    const [allEvents, heroCampaign, latestNews, partners] = await Promise.all([
      getEvents(),
      getActiveHero('sr-Latn'),
      getNews('sr-Latn', 3),
      getPartners(),
    ]);
    const todayStr = new Date().toISOString().split('T')[0]!;
    const upcomingAll = allEvents.filter(
      (e) => e.status !== 'zavrsen' && e.endDate >= todayStr
    );
    const activeYear = upcomingAll[0]?.startDate?.slice(0, 4) || String(new Date().getFullYear());
    const calendarYearEvents = allEvents.filter((e) => e.startDate?.startsWith(activeYear));
    const calendarEvents = calendarYearEvents.length > 0 ? calendarYearEvents : allEvents;
    const upcoming = upcomingAll.slice(0, 4);
    const featuredEvent =
      upcomingAll.find((e) => e.featured) ||
      upcomingAll[0] ||
      allEvents.find((e) => e.featured) ||
      allEvents[0];
    const resolvedHero = resolveHeroCampaignWithEvent(heroCampaign, upcomingAll[0]);
    return {
      allEvents,
      calendarEvents,
      activeYear,
      featuredEvent,
      heroCampaign: resolvedHero,
      upcoming,
      latestNews,
      partners,
    };
  },
  component: HomePage,
});

function HomePage() {
  const { calendarEvents, activeYear, featuredEvent, heroCampaign, upcoming, latestNews, partners } = Route.useLoaderData();

  return (
    <>
      {heroCampaign ? <Hero campaign={heroCampaign} /> : null}
      <UpcomingEvents events={upcoming} year={activeYear} />
      <CalendarBand events={calendarEvents} year={activeYear} />
      {featuredEvent ? <FeaturedFair event={featuredEvent} /> : null}
      <VenuePreview />
      <StatsBand />
      <NewsPreview articles={latestNews} />
      <Partners partners={partners} />
      <Newsletter />
    </>
  );
}
