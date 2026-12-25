import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { Container } from "./Section";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  to?: NonNullable<LinkProps["to"]>;
  params?: any;
}

interface PageHeroProps {
  label: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  image?: string;
  aside?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}

export function PageHero({
  label,
  title,
  description,
  crumbs,
  image,
  aside,
  className,
  as: HeadingTag = "h1",
}: PageHeroProps) {
  return (
    <header
      className={cn("relative overflow-hidden bg-primary text-primary-foreground min-h-[35vh] flex flex-col justify-end", className)}
    >
      {image ? (
        <>
          <img
            src={image}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover object-center opacity-40 transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/75 to-transparent" />
        </>
      ) : null}
      <Container className="relative py-14 md:py-20">
        {crumbs?.length ? (
          <nav aria-label="Putanja" className="mb-8">
            <ol className="label-caps flex flex-wrap items-center gap-2 text-primary-foreground/60">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 ? <span aria-hidden>/</span> : null}
                  {c.to ? (
                    <Link
                      to={c.to}
                      {...(c.params ? { params: c.params } : {})}
                      className="transition-colors hover:text-gold"
                    >
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-primary-foreground/90">{c.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <p className="label-caps text-gold">{label}</p>
            <HeadingTag className={cn(HeadingTag === "h1" ? "text-h1" : "text-h2", "mt-4 max-w-[24ch]")}>
              {title}
            </HeadingTag>
            {description ? (
              <p className="measure text-body-lg mt-5 text-primary-foreground/75">{description}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
      </Container>
    </header>
  );
}
