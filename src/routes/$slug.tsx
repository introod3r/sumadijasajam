import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => {
    const page = await getPageBySlug(params.slug, "sr-Latn");
    if (!page) {
      throw notFound();
    }
    return { page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title
      ? `${loaderData.page.translation.title} — Šumadija sajam`
      : "Šumadija sajam";
    const desc =
      loaderData?.page?.translation?.seo_metadata?.description ||
      "Zvanična stranica Šumadija sajma u Kragujevcu.";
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
  component: DynamicCmsPage,
});

function DynamicCmsPage() {
  const { page } = Route.useLoaderData();
  const translation = page.translation;
  const title = translation?.title || page.slug;
  const desc = translation?.seo_metadata?.description || "";
  const blocks = translation?.blocks || [];
  const isVisual = isVisualBlocksArray(blocks);

  if (isVisual) {
    return (
      <div className="w-full">
        {translation?.status === "DRAFT" && (
          <div className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border-b border-amber-500/30 text-center text-xs py-1.5 px-4 font-medium">
            Nacrt — ova stranica još uvek nije objavljena u CMS-u.
          </div>
        )}
        <BlocksRenderer blocks={blocks} />
      </div>
    );
  }

  return (
    <>
      <PageHero
        label="Šumadija sajam"
        title={title}
        description={desc}
        crumbs={[{ label: "Početna", to: "/" }, { label: title }]}
      />
      <Section>
        {blocks.length > 0 ? (
          <BlocksRenderer blocks={blocks} />
        ) : (
          <p className="text-muted-foreground text-center py-12">
            Sadržaj ove stranice je u pripremi.
          </p>
        )}
      </Section>
    </>
  );
}
