import { createFileRoute } from "@tanstack/react-router";
import { Bus, Car, PlaneTakeoff, TrainFront } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Lokacija i parking — Šumadija sajam Kragujevac";
const DESC =
  "Kako doći do Šumadija sajma u Kragujevcu — automobilom, gradskim i međugradskim prevozom, sa informacijama o parkingu i pristupačnosti.";

export const Route = createFileRoute("/posetioci/lokacija")({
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

const ARRIVAL = [
  {
    icon: Car,
    title: "Automobilom",
    text: "Kragujevac je povezan sa auto-putem E-75 preko Batočine (oko 30 km). Sajamski kompleks je označen saobraćajnom signalizacijom iz pravca centra grada.",
  },
  {
    icon: Bus,
    title: "Gradskim prevozom",
    text: "Do lokacije saobraćaju gradske autobuske linije; stajalište je u neposrednoj blizini ulaza za posetioce.",
  },
  {
    icon: TrainFront,
    title: "Autobuska i železnička stanica",
    text: "Međugradska autobuska stanica i železnička stanica nalaze se u centru grada, na kratkoj vožnji od sajamskog kompleksa.",
  },
  {
    icon: PlaneTakeoff,
    title: "Aerodrom",
    text: "Najbliži međunarodni aerodrom je Beograd „Nikola Tesla”, oko 140 km severno.",
  },
];

const PARKING = [
  "Parking za posetioce u okviru sajamskog kompleksa",
  "Odvojen ulaz i parking za izlagače tokom montaže",
  "Mesta za osobe sa invaliditetom u neposrednoj blizini ulaza",
  "Prostor za autobuse organizovanih grupa",
];

function Page() {
  return (
    <>
      <PageHero
        label="Posetioci"
        title="Lokacija i parking"
        description={DESC}
        image={venueExterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Posetioci", to: "/posetioci" },
          { label: "Lokacija" },
        ]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <p className="label-caps text-accent">Dolazak</p>
            <h2 className="text-h2 mt-3">Kako doći do sajma</h2>
            <div className="mt-8 grid gap-px bg-border sm:grid-cols-2">
              {ARRIVAL.map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-background p-6">
                  <Icon className="h-6 w-6 text-accent" aria-hidden />
                  <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="min-w-0 space-y-8">
            <div className="bg-surface p-8">
              <p className="label-caps text-accent">Adresa</p>
              <p className="text-body-lg mt-4">{site.address}</p>
              <p className="mt-2 text-sm text-muted-foreground">{site.workingHours}</p>
              <Button asChild className="mt-6 w-full">
                <a href={site.mapUrl} target="_blank" rel="noreferrer noopener">
                  Otvorite u mapama
                </a>
              </Button>
            </div>
            <div className="border p-8">
              <p className="label-caps text-accent">Parking</p>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {PARKING.map((p) => (
                  <li key={p} className="border-b pb-3 last:border-b-0 last:pb-0">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="surface">
        <p className="label-caps text-accent">Mapa</p>
        <h2 className="text-h2 mt-3">Sajamski kompleks u Kragujevcu</h2>
        <div className="mt-8 aspect-[16/9] w-full overflow-hidden border bg-background">
          <iframe
            title="Mapa — Šumadija sajam Kragujevac"
            src="https://www.google.com/maps?q=%C5%A0umadija%20sajam%20Kragujevac&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        </div>
      </Section>
    </>
  );
}
