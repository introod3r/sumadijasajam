import { createFileRoute } from "@tanstack/react-router";
import { getPageBySlug } from "@/lib/api/pages";
import { ExhibitorLayout } from "@/components/layout/ExhibitorLayout";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { ExhibitorPromoSubmissionForm } from "@/components/exhibitor/ExhibitorPromoSubmissionForm";
import { Monitor } from "lucide-react";

// List of allowed slugs for the exhibitor section
const VALID_SLUGS = [
  "uredjenje",
  "oprema",
  "prikljucci",
  "av-oprema",
  "bezbednost",
  "parking",
  "logistika",
  "reklame",
  "ocenjivanje",
  "promo-materijali"
];

// Fallback titles if the DB doesn't have the page yet
const FALLBACK_TITLES: Record<string, string> = {
  "uredjenje": "Uređenje prostora",
  "oprema": "Štandovi i oprema",
  "prikljucci": "Struja, voda, internet",
  "av-oprema": "Audio/Video podrška",
  "bezbednost": "Bezbednost i osiguranje",
  "parking": "Parking za izlagače",
  "logistika": "Zastupnici i špediteri",
  "reklame": "Brendiranje i reklame",
  "ocenjivanje": "Ocenjivanje kvaliteta",
  "promo-materijali": "Dostava materijala za promociju i katalog",
};

export const Route = createFileRoute("/izlagaci/$slug")({
  loader: async ({ params }) => {
    // Only fetch from DB if the slug is a valid exhibitor page slug
    if (!VALID_SLUGS.includes(params.slug)) {
      throw new Error("Page not found");
    }
    const page = await getPageBySlug(params.slug, "sr-Latn");
    return { page, slug: params.slug };
  },
  head: ({ loaderData }) => {
    const translation = loaderData?.page?.translation;
    const fallbackTitle = FALLBACK_TITLES[loaderData?.slug || ""] || "Informacije za izlagače";
    
    return {
      meta: [
        { title: `${translation?.title || fallbackTitle} — Šumadija sajam` },
        { name: "description", content: translation?.seo_metadata?.description || "Informacije za izlagače Šumadija sajma." },
      ],
    };
  },
  component: ExhibitorDynamicPage,
});

function ExhibitorDynamicPage() {
  const { page, slug } = Route.useLoaderData();
  const translation = page?.translation;
  const title = translation?.title || FALLBACK_TITLES[slug] || "Stranica";
  const blocks = translation?.blocks || [];

  return (
    <ExhibitorLayout
      title={title}
      description={translation?.seo_metadata?.description || ""}
    >
      {blocks.length > 0 ? (
        <BlocksRenderer blocks={blocks} />
      ) : slug === "promo-materijali" ? null : (
        <div className="py-20 text-center flex flex-col items-center justify-center text-muted-foreground gap-4 bg-surface rounded-xl border border-dashed">
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
            <Monitor className="h-8 w-8 opacity-50" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Sadržaj se priprema</h2>
          <p className="max-w-md">Ova stranica trenutno nema unet sadržaj u CMS-u. Molimo idite u admin panel i dodajte sadržaj za rutu <strong>{slug}</strong>.</p>
        </div>
      )}

      {/* Slanje materijala za društvene mreže i katalog sa skladištenjem u MinIO */}
      {(slug === "reklame" || slug === "ocenjivanje" || slug === "promo-materijali") && (
        <ExhibitorPromoSubmissionForm />
      )}
    </ExhibitorLayout>
  );
}
