import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section, SectionHeader } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event/EventCard";
import { faqs } from "@/data/venue";
import { getUpcomingEvents } from "@/data/events";
import { sortByDate } from "@/lib/format";
import hallInterior from "@/assets/hall-interior.jpg";

const TITLE = "Izlagači — Šumadija sajam Kragujevac";
const DESC =
  "Sve što je izlagačima potrebno: prijava za učešće, tipovi izlagačkog prostora, tehnički uslovi i kontakt službe za izlagače.";

export const Route = createFileRoute("/izlagaci/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Izlagači — Šumadija sajam" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const STEPS = [
  {
    title: "Izbor manifestacije",
    text: "Pregledajte kalendar za 2026. i odaberite manifestaciju koja odgovara vašoj delatnosti.",
  },
  {
    title: "Elektronska prijava",
    text: "Popunite formular sa podacima o firmi, željenim tipom prostora i okvirnom površinom.",
  },
  {
    title: "Potvrda i raspored",
    text: "Služba za izlagače potvrđuje prijavu i predlaže poziciju u hali ili na otvorenom prostoru.",
  },
  {
    title: "Montaža i izlaganje",
    text: "Termini montaže, priključci i uslovi izlaganja definisani su tehničkim uslovima.",
  },
];

const BENEFITS = [
  "Direktan kontakt sa publikom iz Šumadije i centralne Srbije",
  "Zatvoreni i otvoreni izlagački prostor u istom kompleksu",
  "Upis u zvanični spisak izlagača manifestacije",
  "Mogućnost prezentacije u kongresnoj sali",
];

function Page() {
  const exhibitorFaqs = faqs.filter((f) => f.audience === "izlagaci");
  const upcoming = sortByDate(getUpcomingEvents()).slice(0, 3);

  return (
    <>
      <PageHero
        label="Izlagači"
        title="Izlažite na Šumadija sajmu"
        description={DESC}
        image={hallInterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Izlagači" }]}
        aside={
          <Button asChild size="lg" variant="secondary">
            <Link to="/izlagaci/prijava">Prijava za učešće</Link>
          </Button>
        }
      />

      <Section>
        <SectionHeader label="Postupak" title="Od prijave do izlaganja" />
        <ol className="mt-10 grid gap-px bg-border md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="bg-background p-6 md:p-8">
              <span className="font-display text-4xl font-bold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-h4 mt-4">{step.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="label-caps text-accent">Zašto izlagati</p>
            <h2 className="text-h2 mt-3">Prostor koji radi za vaš program</h2>
            <ul className="mt-8 space-y-4">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-4 border-b pb-4 text-body-lg">
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/izlagaci/prijava">Prijavite se</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/izlagaci/tehnicki-uslovi">Tehnički uslovi</Link>
              </Button>
            </div>
          </div>

          <div className="min-w-0">
            <p className="label-caps text-accent">Česta pitanja izlagača</p>
            <dl className="mt-8 space-y-6">
              {exhibitorFaqs.map((f) => (
                <div key={f.question} className="border-b pb-6">
                  <dt className="text-h4">{f.question}</dt>
                  <dd className="mt-3 text-sm text-muted-foreground">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader
          label="Otvoreni pozivi"
          title="Naredne manifestacije"
          action={
            <Button asChild variant="outline">
              <Link to="/dogadjaji">Ceo program</Link>
            </Button>
          }
        />
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </Section>
    </>
  );
}
