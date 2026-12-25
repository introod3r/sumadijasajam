import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { getNews } from "@/lib/api/news";
import { getFullMediaUrl } from "@/lib/api/storage";
import type { NewsCategory } from "@/data/types";
import { NEWS_CATEGORY_LABELS, longDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import hallInterior from "@/assets/hall-interior.jpg";

const TITLE = "Vesti i saopštenja — Šumadija sajam Kragujevac";
const DESC =
  "Najave manifestacija, saopštenja za javnost i izveštaji sa sajmova Šumadija sajma u Kragujevcu.";

export const Route = createFileRoute("/vesti/")({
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
  loader: async ({ location }) => {
    // Determine language, default to sr-Latn
    const lang = (location.search as any)?.lang === 'en' ? 'en' : 'sr-Latn';
    return await getNews(lang);
  },
  component: Page,
});

function Page() {
  const news = Route.useLoaderData();
  const [active, setActive] = useState<NewsCategory | "sve">("sve");
  const sorted = useMemo(
    () => [...news].sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || "")),
    [news],
  );
  const list = active === "sve" ? sorted : sorted.filter((n) => n.category === active);
  const categories = Array.from(new Set(sorted.map((n) => n.category)));

  return (
    <>
      <PageHero
        label="Aktuelno"
        title="Vesti i saopštenja"
        description={DESC}
        image={hallInterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Vesti" }]}
      />

      <Section>
        <div className="flex flex-wrap items-center gap-2 border-b pb-6">
          <Chip active={active === "sve"} onClick={() => setActive("sve")}>
            Sve
          </Chip>
          {categories.map((c) => (
            <Chip key={c} active={active === c} onClick={() => setActive(c)}>
              {NEWS_CATEGORY_LABELS[c]}
            </Chip>
          ))}
        </div>

        <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {list.map((article) => (
            <article key={article.id} className="group flex min-w-0 flex-col bg-card">
              <Link to="/vesti/$slug" params={{ slug: article.slug }} className="block">
                <div className="aspect-[4/3] overflow-hidden bg-surface-2 relative">
                  {article.image ? (
                    <img
                      src={getFullMediaUrl(article.image)}
                      alt={article.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement | null;
                        if (fallback) fallback.style.display = "flex";
                      }}
                    />
                  ) : null}
                  <div 
                    className={cn(
                      "h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/10 to-primary/5 text-primary p-6 text-center",
                      article.image ? "hidden" : "flex"
                    )}
                  >
                    <Newspaper className="h-8 w-8 opacity-50" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Šumadija Sajam</span>
                  </div>
                </div>
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="label-caps text-accent">{NEWS_CATEGORY_LABELS[article.category]}</p>
                <h2 className="font-display mt-3 text-lg font-semibold leading-snug">
                  <Link
                    to="/vesti/$slug"
                    params={{ slug: article.slug }}
                    className="hover:text-accent"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="text-muted-foreground mt-3 flex-1 text-sm">{article.excerpt}</p>
                <p className="label-caps text-muted-foreground mt-5">
                  {longDate(article.publishedAt)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "label-caps border px-4 py-2.5 transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
