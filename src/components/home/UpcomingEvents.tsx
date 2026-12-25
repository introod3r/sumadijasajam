import { Link } from "@tanstack/react-router";
import { EventCard } from "@/components/event/EventCard";
import { Section, SectionHeader } from "@/components/layout/Section";
import type { FairEvent } from "@/data/types";

export function UpcomingEvents({
  events,
  year,
}: {
  events: FairEvent[];
  year?: string;
}) {
  const displayYear = year || events[0]?.startDate?.slice(0, 4) || String(new Date().getFullYear());
  return (
    <Section tone="surface">
      <SectionHeader
        label={`Program ${displayYear}.`}
        title="Predstojeće manifestacije"
        description="Sajamske manifestacije u organizaciji Šumadija sajma, automatski poređane po kalendaru održavanja."
        action={
          <Link
            to="/dogadjaji"
            className="inline-flex items-center border border-border-strong px-5 py-3 text-sm font-semibold transition-colors hover:bg-background"
          >
            Svi događaji
          </Link>
        }
      />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </Section>
  );
}
