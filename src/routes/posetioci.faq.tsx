import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { faqs } from "@/data/venue";
import { site } from "@/data/site";
import conferenceHall from "@/assets/conference-hall.jpg";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

const TITLE = "Česta pitanja — Šumadija sajam Kragujevac";
const DESC =
  "Odgovori na najčešća pitanja posetilaca i izlagača Šumadija sajma — radno vreme, parking, pristupačnost, prijava za učešće i uslovi zakupa.";

export const Route = createFileRoute("/posetioci/faq")({
  loader: async () => {
    const page = await getPageBySlug("posetioci-faq", "sr-Latn");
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
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }),
        },
      ],
    };
  },
  component: Page,
});

const GROUPS = [
  { audience: "posetioci" as const, label: "Posetioci", title: "Pitanja posetilaca" },
  { audience: "izlagaci" as const, label: "Izlagači", title: "Pitanja izlagača" },
];

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Česta pitanja";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];

  return (
    <>
      <PageHero
        label="Posetioci"
        title={pageTitle}
        description={pageDesc}
        image={conferenceHall}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Posetioci", to: "/posetioci" },
          { label: "Česta pitanja" },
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
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-12">
            {GROUPS.map((group) => (
              <div key={group.audience}>
                <p className="label-caps text-accent">{group.label}</p>
                <h2 className="text-h3 mt-3">{group.title}</h2>
                <Accordion type="single" collapsible className="mt-6">
                  {faqs
                    .filter((f) => f.audience === group.audience)
                    .map((f, i) => (
                      <AccordionItem key={f.question} value={`${group.audience}-${i}`}>
                        <AccordionTrigger className="text-left text-base font-semibold">
                          {f.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm text-muted-foreground">
                          {f.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                </Accordion>
              </div>
            ))}
          </div>

          <aside className="min-w-0 bg-surface p-8 lg:sticky lg:top-28 lg:self-start">
            <p className="label-caps text-accent">Niste našli odgovor?</p>
            <p className="mt-4 text-sm text-muted-foreground">
              Pišite nam ili nas pozovite radnim danima {site.workingHours.toLowerCase()}.
            </p>
            <div className="mt-6 space-y-3">
              <Button asChild className="w-full">
                <Link to="/kontakt">Kontaktirajte nas</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
              </Button>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
