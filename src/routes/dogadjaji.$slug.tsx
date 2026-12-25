import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { EventCard } from "@/components/event/EventCard";
import { getEventBySlug, getEvents } from "@/lib/api/events";
import type { FairEvent } from "@/data/types";
import { site } from "@/data/site";
import { CATEGORY_LABELS, STATUS_LABELS, longDateRange, sortByDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { getFullMediaUrl } from "@/lib/api/storage";
import { EventJsonLd } from "@/components/seo/JsonLd";

export const Route = createFileRoute("/dogadjaji/$slug")({
  loader: async ({ params }) => {
    const lang = 'sr-Latn';
    
    const event = await getEventBySlug(params.slug, lang);
    if (!event) throw notFound();
    const allEvents = await getEvents(lang);
    return { event, allEvents };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Manifestacija nije pronađena — Šumadija sajam" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { event } = loaderData;
    const metaTitle = event.seo?.metaTitle || `${event.title} — Šumadija sajam Kragujevac`;
    const metaDesc = event.seo?.metaDescription || event.excerpt;
    const ogImage = event.image ? getFullMediaUrl(event.image) : "https://sumadijasajam.rs/og-image.jpg";
    
    const meta = [
      { title: metaTitle },
      { name: "description", content: metaDesc },
      { property: "og:title", content: metaTitle },
      { property: "og:description", content: metaDesc },
      { property: "og:image", content: ogImage },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: ogImage },
    ];
    
    if (event.seo?.keywords) {
      meta.push({ name: "keywords", content: event.seo.keywords });
    }
    
    return { meta };
  },
  notFoundComponent: EventNotFound,
  component: EventDetail,
});

function EventDetail() {
  const { event, allEvents } = Route.useLoaderData() as { event: FairEvent; allEvents: FairEvent[] };
  const related = sortByDate(allEvents)
    .filter((e) => e.slug !== event.slug && e.category === event.category)
    .slice(0, 3);

  const facts = [
    { label: "Termin", value: longDateRange(event.startDate, event.endDate) },
    { label: "Prostor", value: event.hall },
    { label: "Lokacija", value: event.location },
    { label: "Organizator", value: event.organizer },
    { label: "Kategorija", value: CATEGORY_LABELS[event.category] },
    { label: "Status", value: STATUS_LABELS[event.status] },
  ];

  return (
    <>
      <EventJsonLd event={event} />
      <PageHero
        title={event.title}
        label={`${CATEGORY_LABELS[event.category]} • ${site.name}`}
        description={event.excerpt}
        {...(event.image ? { image: getFullMediaUrl(event.image) } : {})}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Događaji", to: "/dogadjaji" },
          { label: event.title },
        ]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div className="min-w-0">
            {!event.dateConfirmed ? (
              <p className="label-caps mb-8 border-l-2 border-gold bg-surface px-4 py-3 text-muted-foreground">
                Termin još nije zvanično potvrđen
              </p>
            ) : null}

            <div className="measure-wide space-y-5">
              {event.description.map((p) => (
                <p key={p} className="text-body-lg text-muted-foreground">
                  {p}
                </p>
              ))}
            </div>

            {event.program.length > 0 ? (
              <div className="mt-14">
                <h2 className="text-h3 border-b pb-4">Program</h2>
                <ul className="divide-y">
                  {event.program.map((item) => (
                    <li
                      key={`${item.day}-${item.time}-${item.title}`}
                      className="grid gap-2 py-5 sm:grid-cols-[140px_minmax(0,1fr)]"
                    >
                      <div className="label-caps text-accent">
                        {item.day} · {item.time}
                      </div>
                      <div>
                        <p className="font-display font-semibold">{item.title}</p>
                        {item.description ? (
                          <p className="text-muted-foreground mt-1">{item.description}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {event.documents.length > 0 ? (
              <div className="mt-14">
                <h2 className="text-h3 border-b pb-4">Dokumenta</h2>
                <ul className="divide-y">
                  {event.documents.map((doc) => (
                    <li key={doc.title} className="flex items-center justify-between gap-4 py-4">
                      <span>{doc.title}</span>
                      <a href={doc.fileUrl} className="label-caps text-accent hover:underline">
                        Preuzmi
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-muted-foreground mt-14 border-t pt-6">
                Prijavni obrasci, cenovnik i tehnički uslovi za ovu manifestaciju biće objavljeni
                nakon otvaranja prijava.
              </p>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border bg-surface p-6 md:p-8">
              <h2 className="label-caps text-accent">Osnovni podaci</h2>
              <dl className="mt-6 divide-y">
                {facts.map((f) => (
                  <div key={f.label} className="py-3.5">
                    <dt className="label-caps text-muted-foreground">{f.label}</dt>
                    <dd className="font-display mt-1 font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 grid gap-3">
                <Button asChild size="lg">
                  <Link to="/izlagaci/prijava">Prijava za izlagače</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/posetioci/lokacija">Kako do sajma</Link>
                </Button>
              </div>
              <p className="text-muted-foreground mt-6 text-sm">
                Informacije: {site.phone} · {site.email}
              </p>
            </div>
          </aside>
        </div>
      </Section>

      {related.length > 0 ? (
        <Section tone="surface">
          <h2 className="text-h3 border-b pb-6">Srodne manifestacije</h2>
          <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {related.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}

function EventNotFound() {
  return (
    <Section>
      <p className="label-caps text-accent">404</p>
      <h1 className="text-h2 mt-3">Manifestacija nije pronađena</h1>
      <p className="text-muted-foreground measure mt-4">
        Tražena manifestacija ne postoji ili je uklonjena iz programa.
      </p>
      <Button asChild className="mt-8">
        <Link to="/dogadjaji">Svi događaji</Link>
      </Button>
    </Section>
  );
}
