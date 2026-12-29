import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { venueSpaces } from "@/data/venue";
import { site } from "@/data/site";
import { Button } from "@/components/ui/button";
import venueExterior from "@/assets/hero-venue.jpg";
import { InteractiveFloorPlan } from "@/components/venue/InteractiveFloorPlan";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

const TITLE = "Izlagački i kongresni prostor — Šumadija sajam";
const DESC =
  "Hale, kongresna sala i otvoreni platoi Šumadija sajma u Kragujevcu — tehnička opremljenost i mogućnosti zakupa za organizatore i izlagače.";

export const Route = createFileRoute("/prostor/")({
  loader: async () => {
    const page = await getPageBySlug("prostor", "sr-Latn");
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

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Hale, kongresna sala i platoi";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];

  return (
    <>
      <PageHero
        label="Prostor"
        title={pageTitle}
        description={pageDesc}
        image={venueExterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Prostor" }]}
        aside={
          <Button asChild size="lg" variant="secondary">
            <Link to="/prostor/zakup">Upit za zakup</Link>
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
        <div className="space-y-px bg-border">
          {venueSpaces.map((space, i) => (
            <article
              key={space.id}
              className="grid gap-8 bg-background py-10 md:grid-cols-2 md:items-center md:gap-14"
            >
              <div className={i % 2 === 1 ? "md:order-2" : ""}>
                <div className="aspect-[4/3] overflow-hidden bg-surface-2">
                  {space.image ? (
                    <img
                      src={space.image}
                      alt={space.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
              <div className="min-w-0">
                <p className="label-caps text-accent">
                  {space.type === "hala"
                    ? "Izlagačka hala"
                    : space.type === "konferencija"
                      ? "Kongresni prostor"
                      : "Otvoreni prostor"}
                </p>
                <h2 className="text-h3 mt-3">{space.name}</h2>
                <p className="text-muted-foreground measure mt-4">{space.summary}</p>

                <dl className="mt-6 grid grid-cols-2 gap-px bg-border">
                  <div className="bg-surface p-4">
                    <dt className="label-caps text-muted-foreground">Površina</dt>
                    <dd className="font-display mt-1 text-lg font-bold">
                      {space.areaM2 ? `${space.areaM2} m²` : "u pripremi"}
                    </dd>
                  </div>
                  <div className="bg-surface p-4">
                    <dt className="label-caps text-muted-foreground">Kapacitet</dt>
                    <dd className="font-display mt-1 text-lg font-bold">
                      {space.capacity ?? "u pripremi"}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-6 flex flex-wrap gap-2">
                  {space.equipment.map((eq) => (
                    <li key={eq} className="label-caps border px-3 py-2 text-muted-foreground">
                      {eq}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <div className="space-y-6">
          <div>
            <p className="label-caps text-accent font-bold">Interaktivni plan</p>
            <h2 className="text-h2 mt-2">Digitalna mapa sajamskih hala i štandova</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
              Pregledajte raspored štandova u Hali A, Hali B i na otvorenom platou. Kliknite na bilo koji štand za uvid u dimenzije, status ili rezervaciju.
            </p>
          </div>

          <InteractiveFloorPlan />
        </div>
      </Section>

      <Section tone="primary">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <p className="label-caps text-gold">Organizatorima</p>
            <h2 className="text-h2 mt-3">Zakup prostora za vaš događaj</h2>
            <p className="measure text-body-lg mt-4 text-primary-foreground/75">
              Pošaljite upit sa terminom i potrebnom kvadraturom — ponuda sa tehničkim uslovima
              stiže u roku od dva radna dana. Kontakt: {site.phone}.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link to="/prostor/zakup">Pošaljite upit</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
