import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-venue.jpg";
import { Container } from "@/components/layout/Section";
import { site } from "@/data/site";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, longDateRange } from "@/lib/format";

export function Hero({ event }: { event: FairEvent }) {
  return (
    <section className="relative isolate bg-primary text-primary-foreground">
      <img
        src={heroImage}
        alt="Sajamski kompleks Šumadija sajma u Kragujevcu"
        width={1920}
        height={1088}
        fetchPriority="high"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--color-primary)_78%,transparent)]"
      />

      <Container className="flex min-h-[560px] flex-col justify-end pb-0 pt-20 md:min-h-[720px] md:pt-28">
        <div className="max-w-3xl pb-12 md:pb-16">
          <div className="flex flex-wrap items-center gap-3">
            <span className="label-caps bg-accent px-2.5 py-1.5 text-accent-foreground">
              Sledeća manifestacija
            </span>
            <span className="label-caps text-primary-foreground/70">
              {CATEGORY_LABELS[event.category]}
            </span>
          </div>

          <h1 className="text-display mt-6 text-balance">{event.title}</h1>
          <p className="measure mt-5 text-body-lg text-primary-foreground/80">{event.excerpt}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/izlagaci/prijava"
              className="inline-flex items-center gap-2 bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
            >
              Postanite izlagač
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
            <Link
              to="/dogadjaji/$slug"
              params={{ slug: event.slug }}
              className="inline-flex items-center gap-2 border border-primary-line px-6 py-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-soft"
            >
              Program manifestacije
            </Link>
          </div>
        </div>
      </Container>

      {/* Information ledge */}
      <div className="border-t border-primary-line bg-[color-mix(in_oklab,var(--color-primary)_88%,transparent)]">
        <Container>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 py-6 md:grid-cols-4 md:py-7">
            <Ledge label="Termin" value={longDateRange(event.startDate, event.endDate)} />
            <Ledge label="Prostor" value={event.hall} />
            <Ledge label="Lokacija" value={site.city} />
            <Ledge label="Organizator" value={event.organizer} />
          </dl>
        </Container>
      </div>
    </section>
  );
}

function Ledge({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="label-caps text-primary-foreground/50">{label}</dt>
      <dd className="mt-2 text-sm font-medium text-primary-foreground">{value}</dd>
    </div>
  );
}
