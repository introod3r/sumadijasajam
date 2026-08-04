import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { news } from "@/data/news";
import { events } from "@/data/events";
import type { NewsArticle } from "@/data/types";
import { NEWS_CATEGORY_LABELS, longDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/vesti/$slug")({
  loader: ({ params }) => {
    const article = news.find((n) => n.slug === params.slug);
    if (!article) throw notFound();
    return { article };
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
    const title = `${article.title} — Šumadija sajam`;
    return {
      meta: [
        { title },
        { name: "description", content: article.excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: article.excerpt },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: NewsNotFound,
  component: NewsDetail,
});

function NewsDetail() {
  const { article } = Route.useLoaderData() as { article: NewsArticle };
  const related = article.relatedEventSlug
    ? events.find((e) => e.slug === article.relatedEventSlug)
    : undefined;

  return (
    <>
      <PageHero
        label={NEWS_CATEGORY_LABELS[article.category]}
        title={article.title}
        description={longDate(article.publishedAt)}
        {...(article.image ? { image: article.image } : {})}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Vesti", to: "/vesti" },
          { label: article.title },
        ]}
      />

      <Section>
        <div className="measure-wide space-y-5">
          <p className="text-body-lg font-display font-semibold">{article.excerpt}</p>
          {article.body.map((p) => (
            <p key={p} className="text-body-lg text-muted-foreground">
              {p}
            </p>
          ))}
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
