import { Link } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, dayRange, monthShort } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Horizontal wayfinding band across the fair year. */
export function CalendarBand({
  events,
  year,
}: {
  events: FairEvent[];
  year?: string;
}) {
  const displayYear = year || events[0]?.startDate?.slice(0, 4) || String(new Date().getFullYear());
  return (
    <Section>
      <SectionHeader
        label="Kalendar"
        title={`Sajamska godina ${displayYear}.`}
        description="Pregled celog kalendara manifestacija, od februara do decembra."
        action={
          <Link
            to="/dogadjaji/kalendar"
            className="inline-flex items-center border border-border-strong px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface"
          >
            Ceo kalendar
          </Link>
        }
      />

      <div className="no-scrollbar mt-10 -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ol className="flex min-w-max gap-px bg-border">
          {events.map((event) => (
            <li key={event.id} className="w-[210px] bg-background">
              <Link
                to="/dogadjaji/$slug"
                params={{ slug: event.slug }}
                className="group flex h-full flex-col justify-between p-5 transition-colors hover:bg-surface"
              >
                <div>
                  <span className="label-caps text-muted-foreground">
                    {monthShort(event.startDate)}
                  </span>
                  <p
                    className={cn(
                      "mt-2 font-display text-2xl font-bold tracking-tight",
                      event.featured ? "text-accent" : "text-primary",
                    )}
                  >
                    {event.dateConfirmed ? dayRange(event.startDate, event.endDate) : "—"}
                  </p>
                </div>
                <div className="mt-8">
                  <p className="text-sm font-semibold leading-snug decoration-accent decoration-2 underline-offset-4 group-hover:underline">
                    {event.title}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {CATEGORY_LABELS[event.category]}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
