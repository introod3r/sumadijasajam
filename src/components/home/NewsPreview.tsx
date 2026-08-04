import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/layout/Section";
import type { NewsArticle } from "@/data/types";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<NewsArticle["category"], string> = {
  najave: "Najave",
  "sa-sajmova": "Sa sajmova",
  mediji: "Mediji",
  saopstenja: "Saopštenja",
};

export function NewsPreview({ articles }: { articles: NewsArticle[] }) {
  return (
    <Section tone="default" id="vesti">
      <SectionHeader
        label="Vesti i najave"
        title="Iz institucije"
        description="Aktuelnosti, saopštenja i najave sajamskih manifestacija."
        action={
          <Link
            to="/vesti"
            className="inline-flex items-center gap-2 border border-border-strong px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface"
          >
            Sve vesti
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </Link>
        }
      />

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article, index) => (
          <article
            key={article.id}
            className={cn(
              "group flex min-w-0 flex-col border bg-card",
              index === 0 && "md:col-span-2 lg:col-span-1",
            )}
          >
            <Link
              to="/vesti"
              className="block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                {article.image ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    width={800}
                    height={500}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : null}
              </div>
            </Link>
            <div className="flex flex-1 flex-col p-5 md:p-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="label-caps text-accent">{CATEGORY_LABELS[article.category]}</span>
                <span className="text-xs text-muted-foreground" aria-label="Datum objave">
                  {article.publishedAt}
                </span>
              </div>
              <h3 className="text-h3 mt-4">
                <Link
                  to="/vesti"
                  className="decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-primary group-hover:underline"
                >
                  {article.title}
                </Link>
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {article.excerpt}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
