import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, MapPin, ParkingSquare, Ticket } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section, SectionHeader } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event/EventCard";
import { getUpcomingEvents } from "@/data/events";
import { faqs } from "@/data/venue";
import { site } from "@/data/site";
import { sortByDate } from "@/lib/format";
import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Informacije za posetioce — Šumadija sajam Kragujevac";
const DESC =
  "Radno vreme, ulaznice, dolazak i parking, pristupačnost i odgovori na česta pitanja posetilaca Šumadija sajma u Kragujevcu.";

export const Route = createFileRoute("/posetioci/")({
  loader: async () => {
    const page = await getPageBySlug("posetioci", "sr-Latn");
    return { page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || TITLE;
    const desc = loaderData?.page?.translation?.seo_metadata?.description || DESC;
    return {
      meta: [
        { title: title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

const CARDS = [
  {
    icon: Clock,
    title: "Radno vreme",
    text: "Radno vreme se objavljuje uz svaku manifestaciju. Kancelarije rade radnim danima 07.30—15.30.",
  },
  {
    icon: Ticket,
    title: "Ulaznice",
    text: "Većina manifestacija ima ulaz po ceni objavljenoj uz konkretan događaj; pojedini programi su besplatni.",
  },
  {
    icon: ParkingSquare,
    title: "Parking",
    text: "Parking je obezbeđen u okviru sajamskog kompleksa, sa preko 500 mesta za posetioce i izlagače.",
  },
  {
    icon: MapPin,
    title: "Lokacija",
    text: "Save Kovačevića bb, 34000 Kragujevac",
  },
];

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Planirajte posetu";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];

  const visitorFaqs = faqs.filter((f) => f.audience === "posetioci");
  const upcoming = sortByDate(getUpcomingEvents()).slice(0, 3);

  return (
    <>
      <PageHero
        label="Posetioci"
        title={pageTitle}
        description={pageDesc}
        image={venueExterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Posetioci" }]}
        aside={
          <Button asChild size="lg" variant="secondary">
            <Link to="/posetioci/lokacija">Dolazak i parking</Link>
          </Button>
        }
      />

      {isVisualBlocksArray(blocks) ? (
        <BlocksRenderer blocks={blocks} />
      ) : blocks.length > 2 ? (
        <Section tone="surface" className="border-b">
          <div className="max-w-5xl mx-auto">
            <BlocksRenderer blocks={blocks} />
          </div>
        </Section>
      ) : null}

      <Section>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-background p-6 md:p-8">
              <Icon className="h-6 w-6 text-accent" aria-hidden />
              <h2 className="text-h4 mt-5">{title}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeader
          label="Program"
          title="Naredne manifestacije"
          action={
            <Button asChild variant="outline">
              <Link to="/dogadjaji/kalendar">Kalendar manifestacija</Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <p className="label-caps text-accent">Česta pitanja</p>
            <h2 className="text-h2 mt-3">Pre nego što krenete</h2>
            <dl className="mt-8 space-y-6">
              {visitorFaqs.map((f) => (
                <div key={f.question} className="border-b pb-6">
                  <dt className="text-h4">{f.question}</dt>
                  <dd className="mt-3 text-sm text-muted-foreground">{f.answer}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="outline" className="mt-8">
              <Link to="/posetioci/faq">Sva pitanja i odgovori</Link>
            </Button>
          </div>

          <aside className="min-w-0 bg-surface p-8">
            <p className="label-caps text-accent">Kontakt za posetioce</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-accent">
                  {site.email}
                </a>
              </li>
              <li className="text-muted-foreground">{site.workingHours}</li>
              <li className="text-muted-foreground">{site.address}</li>
            </ul>
          </aside>
        </div>
      </Section>
    </>
  );
}
