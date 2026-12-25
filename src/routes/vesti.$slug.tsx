import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { getArticleBySlug } from "@/lib/api/news";
import { getEventBySlug } from "@/lib/api/events";
import type { NewsArticle, FairEvent } from "@/data/types";
import { NEWS_CATEGORY_LABELS, longDate } from "@/lib/format";
import { getFullMediaUrl } from "@/lib/api/storage";
import { Button } from "@/components/ui/button";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { NewsJsonLd } from "@/components/seo/JsonLd";

export const Route = createFileRoute("/vesti/$slug")({
  loader: async ({ params }) => {
    const lang = 'sr-Latn';
    
    const article = await getArticleBySlug(params.slug, lang);
    if (!article) throw notFound();
    let related = undefined;
    if (article.relatedEventSlug) {
       related = await getEventBySlug(article.relatedEventSlug, lang);
    }
    return { article, related };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Vest nije pronađena — Šumadija sajam" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { article } = loaderData;
    const metaTitle = article.seo?.metaTitle || `${article.title} — Šumadija sajam`;
    const metaDesc = article.seo?.metaDescription || article.excerpt;
    const ogImage = article.image ? getFullMediaUrl(article.image) : "https://sumadijasajam.rs/og-image.jpg";
    
    const meta = [
      { title: metaTitle },
      { name: "description", content: metaDesc },
      { property: "og:title", content: metaTitle },
      { property: "og:description", content: metaDesc },
      { property: "og:image", content: ogImage },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: ogImage },
    ];
    
    if (article.seo?.keywords) {
      meta.push({ name: "keywords", content: article.seo.keywords });
    }
    
    return { meta };
  },
  notFoundComponent: NewsNotFound,
  component: NewsDetail,
});

function NewsDetail() {
  const { article, related } = Route.useLoaderData() as { article: NewsArticle, related?: FairEvent };

  return (
    <>
      <NewsJsonLd article={article} />
      <PageHero
        label={NEWS_CATEGORY_LABELS[article.category]}
        title={article.title}
        description={longDate(article.publishedAt)}
        {...(article.image ? { image: getFullMediaUrl(article.image) } : {})}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Vesti", to: "/vesti" },
          { label: article.title },
        ]}
      />

      <Section>
        <div className="measure-wide space-y-5">
          <p className="text-body-lg font-display font-semibold">{article.excerpt}</p>
          <BlocksRenderer blocks={article.body || []} />
        </div>

        {related ? (
          <div className="measure-wide mt-14 border-t pt-8">
            <p className="label-caps text-accent">Povezana manifestacija</p>
            <h2 className="text-h3 mt-3">{related.title}</h2>
            <Button asChild className="mt-6">
              <Link to="/dogadjaji/$slug" params={{ slug: related.slug }}>
                Detalji manifestacije
              </Link>
            </Button>
          </div>
        ) : null}

        <div className="mt-14 border-t pt-8">
          <Button asChild variant="outline">
            <Link to="/vesti">Sve vesti</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}

function NewsNotFound() {
  return (
    <Section>
      <p className="label-caps text-accent">404</p>
      <h1 className="text-h2 mt-3">Vest nije pronađena</h1>
      <Button asChild className="mt-8">
        <Link to="/vesti">Sve vesti</Link>
      </Button>
    </Section>
  );
}
