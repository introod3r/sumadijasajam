import { createFileRoute } from "@tanstack/react-router";
import { Bus, Car, PlaneTakeoff, TrainFront } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import venueExterior from "@/assets/hero-venue.jpg";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

const TITLE = "Lokacija i parking — Šumadija sajam Kragujevac";
const DESC =
  "Kako doći do Šumadija sajma u Kragujevcu — automobilom, gradskim i međugradskim prevozom, sa informacijama o parkingu i pristupačnosti.";

export const Route = createFileRoute("/posetioci/lokacija")({
  loader: async () => {
    const page = await getPageBySlug("posetioci-lokacija", "sr-Latn");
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
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Lokacija i parking";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];

  return (
    <>
      <PageHero
        label="Posetioci"
        title={pageTitle}
        description={pageDesc}
        image={venueExterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Posetioci", to: "/posetioci" },
          { label: "Lokacija i parking" },
        ]}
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
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <p className="label-caps text-accent">Dolazak</p>
            <h2 className="text-h2 mt-3">Kako doći do sajma</h2>
            <div className="mt-8 grid gap-px bg-border sm:grid-cols-2">
              {ARRIVAL.map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-background p-6">
                  <Icon className="h-6 w-6 text-accent" aria-hidden />
                  <h3 className="mt-4 text-h4">{title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>

            {/* Public Transport Schedule & Driving Instructions */}
            <div className="mt-12 space-y-6">
              <div className="border-l-2 border-accent pl-4">
                <h3 className="text-h3">Gradski autobuski prevoz do Šumadija sajma</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Autobusko stajalište nalazi se u neposrednoj blizini sajamskog kompleksa. Do sajma saobraćaju linije 9 i 12.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Linija 9 */}
                <div className="rounded-xl border bg-surface/50 p-6 shadow-xs">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground font-bold text-sm">
                        9
                      </span>
                      <div>
                        <h4 className="text-h4">Kozujevo – Cvetojevac</h4>
                        <p className="text-xs text-muted-foreground">Staje direktno kod ulaza sajma</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2 py-0.5 rounded">
                      Radni dan & Subota
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-foreground mb-1">Smer A (Kozujevo ➔ Cvetojevac):</p>
                      <p className="font-sans tabular-nums text-muted-foreground leading-relaxed bg-background/80 p-2.5 rounded-lg border">
                        04:20 • 05:00 • 05:50 • 06:45 • 09:15 • 10:55 • 11:40 • 12:30 • 13:20 • 14:15 • 15:10 • 16:15 • 17:45 • 19:15 • 20:45 • 22:20
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground mb-1">Smer B (Cvetojevac ➔ Kozujevo):</p>
                      <p className="font-sans tabular-nums text-muted-foreground leading-relaxed bg-background/80 p-2.5 rounded-lg border">
                        05:00 • 05:50 • 06:45 • 07:40 • 10:05 • 11:45 • 12:30 • 13:20 • 14:10 • 15:05 • 16:00 • 17:00 • 18:30 • 20:00 • 21:30 • 23:00
                      </p>
                    </div>
                  </div>
                </div>

                {/* Linija 12 */}
                <div className="rounded-xl border bg-surface/50 p-6 shadow-xs">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                        12
                      </span>
                      <div>
                        <h4 className="text-h4">Metro – Stanovo – Metro</h4>
                        <p className="text-xs text-muted-foreground">Kružna linija kroz grad</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      Polasci
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-foreground mb-1">Satnice polazaka:</p>
                      <p className="font-sans tabular-nums text-muted-foreground leading-relaxed bg-background/80 p-2.5 rounded-lg border">
                        05:20 • 05:55 • 06:40 • 07:50 • 08:40 • 09:30 • 10:25 • 12:00 • 13:10 • 14:15 • 15:15 • 16:10 • 17:10 • 18:30 • 19:30 • 20:30 • 22:15
                      </p>
                    </div>
                    <p className="text-[11px] text-muted-foreground italic pt-1">
                      Napomena: Nedeljom se primenjuje redukovani red vožnje Javnog komunalnog preduzeća „Šumadija” Kragujevac.
                    </p>
                  </div>
                </div>
              </div>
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
