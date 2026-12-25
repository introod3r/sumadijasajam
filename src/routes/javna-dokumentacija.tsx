import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { 
  FileText, 
  Download, 
  Search, 
  Calendar, 
  Filter, 
  ExternalLink, 
  ShieldCheck, 
  Building2, 
  Clock,
  Sparkles
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  getPublicDocuments, 
  DOCUMENT_CATEGORIES, 
  PublicDocument 
} from "@/lib/api/publicDocuments";
import venueExterior from "@/assets/hero-venue.jpg";
import { toast } from "sonner";

const TITLE = "Javna dokumentacija i nabavke — Šumadija sajam";
const DESC = "Službena javna dokumentacija, oglasi o javnim nabavkama, javni pozivi, licitacije i pravna akta preduzeća Šumadija sajam d.o.o. Kragujevac.";

export const Route = createFileRoute("/javna-dokumentacija")({
  loader: async () => {
    const documents = await getPublicDocuments({ onlyActive: true });
    return { documents };
  },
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
  component: PublicDocumentsPage,
});

function PublicDocumentsPage() {
  const { documents } = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Sve kategorije");

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesCategory =
        selectedCategory === "Sve kategorije" || doc.category === selectedCategory;
      const matchesSearch =
        search.trim() === "" ||
        doc.title.toLowerCase().includes(search.toLowerCase()) ||
        (doc.description && doc.description.toLowerCase().includes(search.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [documents, search, selectedCategory]);

  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString("sr-RS", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const copyDocLink = (url: string, title: string) => {
    navigator.clipboard.writeText(url);
    toast.success("Link dokumenta je kopiran", {
      description: title,
    });
  };

  return (
    <>
      <PageHero
        label="Transparentnost i javnost rada"
        title="Javna dokumentacija i nabavke"
        description="Službeni oglasi o javnim nabavkama, javni pozivi, licitacije, finansijski izveštaji i statutarna akta Šumadija sajma."
        image={venueExterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "O nama", to: "/o-nama" },
          { label: "Javna dokumentacija" },
        ]}
      />

      <Section>
        {/* Info Banner */}
        <div className="mb-10 rounded-2xl border bg-surface/60 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-foreground">
                Zvanični registar javnih akata preduzeća
              </h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-2xl leading-relaxed">
                U skladu sa Zakonom o javnim nabavkama i načelima transparentnosti gradskih preduzeća, svi oglasi, konkursne dokumentacije i odluke dostupni su za javni uvid i preuzimanje.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs font-mono text-muted-foreground bg-background px-4 py-2 rounded-xl border">
            <Building2 className="h-4 w-4 text-accent" />
            <span>Ukupno objavljenih akata: <strong className="text-foreground">{documents.length}</strong></span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pretraži po nazivu, broju nabavke ili ključnoj reči..."
                className="pl-10 h-11 bg-background"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Poništi
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5 text-accent" />
              <span>Kategorija:</span>
              <span className="font-bold text-foreground">{selectedCategory}</span>
              <span>({filteredDocuments.length})</span>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 pt-1 border-b pb-4">
            {DOCUMENT_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm font-bold"
                      : "bg-surface hover:bg-surface/80 text-muted-foreground hover:text-foreground border"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Documents List */}
        <div className="mt-8 space-y-4">
          {filteredDocuments.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-12 text-center bg-surface/30">
              <FileText className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
              <h3 className="font-display font-semibold text-lg">Nema pronađenih dokumenata</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Pokušajte sa drugačijim kriterijumom pretrage ili izaberite kategoriju „Sve kategorije”.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("Sve kategorije");
                }}
                className="mt-4"
              >
                Prikaži sve dokumente
              </Button>
            </div>
          ) : (
            filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="group rounded-2xl border bg-card p-5 sm:p-6 transition-all duration-200 hover:shadow-md hover:border-accent/40 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 group-hover:scale-105 transition-transform">
                    <FileText className="h-6 w-6" />
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-[11px] font-semibold bg-surface">
                        {doc.category}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                        <Calendar className="h-3 w-3 text-accent" />
                        <span>Objavljeno: {formatDate(doc.publication_date)}</span>
                      </div>
                      {doc.file_size && (
                        <span className="text-[11px] font-mono text-muted-foreground/70 bg-muted px-2 py-0.5 rounded">
                          {doc.file_size}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold font-display text-foreground group-hover:text-primary transition-colors leading-snug">
                      {doc.title}
                    </h3>

                    {doc.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {doc.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end md:self-center pt-2 md:pt-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyDocLink(doc.file_url, doc.title)}
                    className="h-9 px-3 text-xs gap-1.5"
                    title="Kopiraj link dokumenta"
                  >
                    <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                    <span>Link</span>
                  </Button>

                  <Button
                    size="sm"
                    asChild
                    className="h-9 px-4 text-xs gap-1.5 font-bold shadow-xs"
                  >
                    <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                      <Download className="h-3.5 w-3.5" />
                      <span>Preuzmi PDF</span>
                    </a>
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Section>
    </>
  );
}
