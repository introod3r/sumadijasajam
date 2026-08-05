import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section, SectionHeader } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { venueSpaces } from "@/data/venue";
import conferenceHall from "@/assets/conference-hall.jpg";

const TITLE = "Tehnički uslovi izlaganja — Šumadija sajam";
const DESC =
  "Tehnički uslovi izlaganja na Šumadija sajmu: termini montaže i demontaže, priključci, visine štandova, bezbednost i obaveze izlagača.";

export const Route = createFileRoute("/izlagaci/tehnicki-uslovi")({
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

const SECTIONS = [
  {
    id: "montaza",
    title: "Montaža i demontaža",
    items: [
      "Montaža počinje dva dana pre otvaranja manifestacije, u terminu koji izlagač dobija uz potvrdu prijave.",
      "Demontaža je moguća tek po zvaničnom zatvaranju manifestacije.",
      "Ulazak vozila u halu odobrava se isključivo u terminima montaže i demontaže.",
    ],
  },
  {
    id: "prikljucci",
    title: "Priključci i instalacije",
    items: [
      "Standardni priključak je 230 V; trofazni priključak 400 V se posebno naručuje.",
      "Priključak vode i odvoda dostupan je na određenim pozicijama u halama.",
      "Sve elektro radove na štandu izvodi ovlašćeno lice, uz prethodnu prijavu tehničkoj službi.",
    ],
  },
  {
    id: "standovi",
    title: "Izgled i visina štanda",
    items: [
      "Maksimalna visina konstrukcije u halama definiše se prema poziciji štanda i utvrđuje pre montaže.",
      "Zadnje strane zidova okrenute prema susednim štandovima moraju biti obrađene.",
      "Eksponati i konstrukcije ne smeju izlaziti van zakupljene površine.",
    ],
  },
  {
    id: "bezbednost",
    title: "Bezbednost i obaveze izlagača",
    items: [
      "Prolazi i evakuacioni putevi moraju ostati slobodni tokom cele manifestacije.",
      "Upotreba otvorenog plamena i zapaljivih materijala nije dozvoljena bez posebne saglasnosti.",
      "Izlagač odgovara za svoje eksponate i opremu tokom radnog vremena manifestacije.",
    ],
  },
];

function Page() {
  return (
    <>
      <PageHero
        label="Izlagači"
        title="Tehnički uslovi izlaganja"
        description={DESC}
        image={conferenceHall}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Izlagači", to: "/izlagaci" },
          { label: "Tehnički uslovi" },
        ]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="Sadržaj" className="lg:sticky lg:top-28 lg:self-start">
            <p className="label-caps text-accent">Sadržaj</p>
            <ul className="mt-4 space-y-3 text-sm">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-muted-foreground transition-colors hover:text-accent">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 space-y-12">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-t pt-8 first:border-t-0 first:pt-0">
                <h2 className="text-h3">{s.title}</h2>
                <ul className="mt-5 space-y-4">
                  {s.items.map((item) => (
                    <li key={item} className="border-l-2 border-border pl-5 text-body-lg text-muted-foreground">
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="border-t pt-8">
              <h2 className="text-h3">Oprema po prostorima</h2>
              <dl className="mt-6 grid gap-px bg-border sm:grid-cols-2">
                {venueSpaces.map((space) => (
                  <div key={space.id} className="bg-background p-6">
                    <dt className="text-h4">{space.name}</dt>
                    <dd className="mt-3 flex flex-wrap gap-2">
                      {space.equipment.map((eq) => (
                        <span key={eq} className="border px-3 py-1 text-xs text-muted-foreground">
                          {eq}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <div className="flex flex-wrap gap-3 border-t pt-8">
              <Button asChild size="lg">
                <Link to="/izlagaci/prijava">Prijava za učešće</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/kontakt">Pitanje tehničkoj službi</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

void SectionHeader;
