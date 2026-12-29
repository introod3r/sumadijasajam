import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { getPartners } from "@/lib/api/partners";
import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

export const Route = createFileRoute("/partneri")({
  loader: async () => {
    const [partners, page] = await Promise.all([
      getPartners(),
      getPageBySlug("partneri", "sr-Latn")
    ]);
    return { partners, page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || "Partneri i Prijatelji Sajma — Šumadija sajam";
    const desc = loaderData?.page?.translation?.seo_metadata?.description || "Ponosni smo na saradnju sa vodećim institucijama i kompanijama koje podržavaju naš rad i razvoj.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: PartnersPage,
});

function PartnersPage() {
  const { partners, page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Partneri i Prijatelji Sajma";
  const pageDesc = translation?.seo_metadata?.description || "Ponosni smo na saradnju sa vodećim institucijama i kompanijama koje podržavaju naš rad i razvoj.";
  const blocks = translation?.blocks || [];

  return (
    <>
      <PageHero
        label="Naši Partneri"
        title={pageTitle}
        description={pageDesc}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Partneri" },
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
      <Section className="bg-background">
        <div className="max-w-4xl mx-auto space-y-16">
          
          <div>
            <h2 className="text-h3 text-center mb-10">Zvanični Pokrovitelj</h2>
            <div className="flex justify-center">
              {partners.filter(p => p.tier === "Pokrovitelj").map(partner => (
                <a key={partner.id} href={partner.link || '#'} target="_blank" rel="noreferrer" className="block group">
                  <div className="p-8 border bg-surface rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-accent hover:shadow-lg transition-all w-64 h-64">
                    {partner.logo?.storage_path && (
                      <img src={partner.logo.storage_path} alt={partner.name} className="max-h-32 object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
                    )}
                    <span className="font-display font-bold text-center">{partner.name}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-h3 text-center mb-10">Strateški Partneri</h2>
            <div className="flex flex-wrap justify-center gap-6">
              {partners.filter(p => p.tier === "Partner").map(partner => (
                <a key={partner.id} href={partner.link || '#'} target="_blank" rel="noreferrer" className="block group">
                  <div className="p-6 border bg-surface rounded-xl flex items-center justify-center hover:border-accent hover:shadow-md transition-all w-48 h-48">
                    {partner.logo?.storage_path ? (
                      <img src={partner.logo.storage_path} alt={partner.name} className="max-w-full max-h-24 object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
                    ) : (
                      <span className="font-display font-bold text-center">{partner.name}</span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
          
        </div>
      </Section>
    </>
  );
}
