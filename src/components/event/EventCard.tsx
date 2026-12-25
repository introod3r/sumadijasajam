import { Link } from "@tanstack/react-router";
import type { FairEvent } from "@/data/types";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  dayRange,
  isActiveStatus,
  longDateRange,
  monthShort,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { getFullMediaUrl } from "@/lib/api/storage";

interface EventCardProps {
  event: FairEvent;
  variant?: "default" | "featured" | "compact";
  className?: string;
}

export function EventCard({ event, variant = "default", className }: EventCardProps) {
  if (variant === "compact") return <CompactCard event={event} className={className} />;
  if (variant === "featured") return <FeaturedCard event={event} className={className} />;
  return <DefaultCard event={event} className={className} />;
}

function StatusPill({ event }: { event: FairEvent }) {
  const active = isActiveStatus(event.status);
  return (
    <span
      className={cn(
        "label-caps px-2.5 py-1.5",
        active ? "bg-accent text-accent-foreground" : "bg-surface-2 text-muted-foreground",
      )}
    >
      {STATUS_LABELS[event.status]}
    </span>
  );
}

function DateBlock({
  event,
  invert = false,
  responsive = false,
}: {
  event: FairEvent;
  invert?: boolean;
  responsive?: boolean;
}) {
  return (
    <div
      className={cn(
        "shrink-0",
        responsive
          ? "flex items-baseline gap-2 @[340px]:block @[340px]:text-center"
          : "text-center",
      )}
    >
      <span
        className={cn(
          "block font-display font-bold leading-none tracking-tight",
          responsive ? "text-xl @[340px]:text-2xl" : "text-2xl",
          invert ? "text-primary-foreground" : "text-primary",
        )}
      >
        {dayRange(event.startDate, event.endDate)}
      </span>
      <span
        className={cn(
          "label-caps block",
          responsive ? "mt-0 @[340px]:mt-1.5" : "mt-1.5",
          invert ? "text-primary-foreground/60" : "text-muted-foreground",
        )}
      >
        {monthShort(event.startDate)}
      </span>
    </div>
  );
}

function DefaultCard({ event, className }: { event: FairEvent; className?: string | undefined }) {
  return (
    <article
      className={cn(
        "@container group flex min-w-0 flex-col overflow-x-clip border bg-card",
        className,
      )}
    >
      <Link
        to="/dogadjaji/$slug"
        params={{ slug: event.slug }}
        className="block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
          {event.image ? (
            <img
              src={getFullMediaUrl(event.image)}
              alt={event.title}
              loading="lazy"
              width={1400}
              height={1050}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : null}
          <div className="absolute left-0 top-0 flex gap-px">
            <span className="label-caps bg-background/95 px-2.5 py-1.5 text-primary">
              {CATEGORY_LABELS[event.category]}
            </span>
            {isActiveStatus(event.status) ? <StatusPill event={event} /> : null}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 @[340px]:p-6">
        <div className="flex flex-col gap-3 border-b pb-4 @[340px]:flex-row @[340px]:items-start @[340px]:gap-5 @[340px]:pb-5">
          <DateBlock event={event} responsive />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[clamp(1.125rem,0.95rem+2.2cqi,1.375rem)] font-semibold leading-[1.2] tracking-[-0.015em] break-words">
              <Link
                to="/dogadjaji/$slug"
                params={{ slug: event.slug }}
                className="decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-primary group-hover:underline"
              >
                {event.title}
              </Link>
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground @[340px]:mt-2">
              {event.dateConfirmed
                ? longDateRange(event.startDate, event.endDate)
                : "Termin se potvrđuje"}
            </p>
          </div>
        </div>
        <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground @[340px]:mt-5">
          {event.excerpt}
        </p>
        <p className="label-caps mt-4 text-muted-foreground @[340px]:mt-5">{event.hall}</p>
      </div>
    </article>
  );
}

function FeaturedCard({ event, className }: { event: FairEvent; className?: string | undefined }) {
  return (
    <article className={cn("grid gap-0 border bg-card lg:grid-cols-2", className)}>
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2 lg:aspect-auto lg:min-h-[420px]">
        {event.image ? (
          <img
            src={getFullMediaUrl(event.image)}
            alt={event.title}
            loading="lazy"
            width={1400}
            height={1000}
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div className="flex flex-col justify-center p-7 md:p-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="label-caps text-primary font-bold">{CATEGORY_LABELS[event.category]}</span>
          <span className="h-px w-10 bg-gold" aria-hidden />
          <span className="label-caps text-muted-foreground">Izdvojena manifestacija</span>
        </div>
        <h3 className="text-h2 mt-5">{event.title}</h3>
        <p className="measure mt-4 text-body-lg text-muted-foreground">{event.excerpt}</p>

        <dl className="mt-8 grid grid-cols-2 gap-px border bg-border sm:grid-cols-3">
          <Meta label="Termin" value={longDateRange(event.startDate, event.endDate)} />
          <Meta label="Prostor" value={event.hall} />
          <Meta label="Organizator" value={event.organizer} />
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/dogadjaji/$slug"
            params={{ slug: event.slug }}
            className="bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-soft"
          >
            Detalji manifestacije
          </Link>
          <Link
            to="/izlagaci/prijava"
            className="border border-border-strong px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:bg-surface"
          >
            Prijava za izlaganje
          </Link>
        </div>
      </div>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card p-4">
      <dt className="label-caps text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-sm font-medium">{value}</dd>
    </div>
  );
}

function CompactCard({ event, className }: { event: FairEvent; className?: string | undefined }) {
  return (
    <Link
      to="/dogadjaji/$slug"
      params={{ slug: event.slug }}
      className={cn(
        "group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 border-b py-5 transition-colors hover:bg-surface",
        className,
      )}
    >
      <DateBlock event={event} />
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <h3 className="truncate text-base font-semibold decoration-accent decoration-2 underline-offset-4 group-hover:underline">
            {event.title}
          </h3>
          {isActiveStatus(event.status) ? <StatusPill event={event} /> : null}
        </div>
        <p className="mt-1.5 truncate text-sm text-muted-foreground">
          {CATEGORY_LABELS[event.category]} · {event.hall}
        </p>
      </div>
    </Link>
  );
}
