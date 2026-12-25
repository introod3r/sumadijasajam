import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { events } from "@/data/events";
import { getEvents } from "@/lib/api/events";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, STATUS_LABELS, dayRange, monthLong, sortByDate } from "@/lib/format";
import hallInterior from "@/assets/hall-interior.jpg";

import { EventCard } from "@/components/events/EventCard";
import { MiniCalendar } from "@/components/events/MiniCalendar";
import { EventFilters } from "@/components/events/EventFilters";

const TITLE = "Kalendar manifestacija — Šumadija sajam";
const DESC =
  "Hronološki pregled svih predstojećih sajamskih i kongresnih manifestacija Šumadija sajma u Kragujevcu.";

export const Route = createFileRoute("/dogadjaji/kalendar")({
  loader: ({ location }) => {
    const lang = (location.search as any)?.lang === 'en' ? 'en' : 'sr-Latn';
    return getEvents(lang);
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
  component: Page,
});

function Page() {
  const loadedEvents = Route.useLoaderData();
  const effectiveEvents = loadedEvents && loadedEvents.length > 0 ? loadedEvents : events;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // If user clicks a date in the mini calendar, update month filter (or clear it if unselecting)
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      const val = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      setSelectedMonth(val);
    } else {
      setSelectedMonth("");
    }
  };

  // Base upcoming events
  const todayStr = new Date().toISOString().split("T")[0]!;
  const upcomingEvents = sortByDate(effectiveEvents).filter(event => {
    return event.status !== "zavrsen" && event.endDate >= todayStr;
  });

  // Filter events based on state
  const filteredEvents = upcomingEvents.filter(event => {

    // Search
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // Category
    if (selectedCategory && event.category !== selectedCategory) {
      return false;
    }
    // Status
    if (statusFilter && event.status !== statusFilter) {
      return false;
    }
    // Month (check if startDate starts with selectedMonth)
    if (selectedMonth && !event.startDate.startsWith(selectedMonth)) {
      // Also check endDate just in case it spans multiple months
      if (!event.endDate.startsWith(selectedMonth)) {
        return false;
      }
    }
    return true;
  });

  return (
    <>
      <PageHero
        label="Pregled događaja"
        title="Kalendar događaja"
        description={DESC}
        image={hallInterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Događaji", to: "/dogadjaji" },
          { label: "Kalendar" },
        ]}
      />

      <div className="bg-surface border-b py-6">
        <Section className="!py-0">
          <EventFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
          />
        </Section>
      </div>

      <Section className="bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10 items-start">
          {/* Left Column: Grid + Archive Link */}
          <div className="flex flex-col">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredEvents.length > 0 ? (
                filteredEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))
              ) : (
                <div className="col-span-full py-20 text-center text-muted-foreground bg-surface rounded-2xl border border-dashed">
                  <p className="text-lg font-medium">Nema događaja koji odgovaraju pretrazi.</p>
                  <button onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("");
                    setSelectedMonth("");
                    setStatusFilter("");
                  }} className="text-accent underline mt-2">Resetuj filtere</button>
                </div>
              )}
            </div>

            <div className="mt-12 pt-8 text-center border-t border-border/50">
              <Link to="/dogadjaji/arhiva" className="text-muted-foreground hover:text-accent transition-colors underline underline-offset-4">
                Pregledaj završene događaje u Arhivi
              </Link>
            </div>
          </div>

          {/* Right Column (Desktop) / Bottom (Mobile): Sidebar Calendar */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            <h3 className="font-display text-xl font-semibold px-1 text-center">
              {selectedDate ? selectedDate.toLocaleString('sr-Latn', { month: 'long', year: 'numeric' }) : "Izaberi datum"}
            </h3>
            <div className="flex justify-center">
              <MiniCalendar 
                events={upcomingEvents} // pass upcoming events so it highlights correctly
                selectedDate={selectedDate}
                onSelectDate={handleDateSelect}
              />
            </div>
          </aside>

        </div>
      </Section>
    </>
  );
}
