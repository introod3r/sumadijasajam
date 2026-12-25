import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { searchPromoMaterialsByLookup, ExhibitorPromoMaterial } from "@/lib/api/exhibitorPromoMaterials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Search, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  FolderCheck, 
  ShieldCheck, 
  UploadCloud,
  FileBox,
  Layers
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/izlagaci/dashboard/")({
  head: () => ({
    meta: [
      { title: "Portal za Izlagače — Šumadija sajam" },
      { name: "description", content: "Pristupite vašem izlagačkom dashboardu i pratite status promotivnih materijala i kataloga." }
    ],
  }),
  component: ExhibitorDashboardLookupPage,
});

function ExhibitorDashboardLookupPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ExhibitorPromoMaterial[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast.error("Unesite PIB, e-mail ili naziv kompanije");
      return;
    }

    setIsSearching(true);
    const data = await searchPromoMaterialsByLookup(query);
    setResults(data);
    setIsSearching(false);

    if (data.length === 1) {
      // If exactly 1 match found, navigate directly!
      toast.success(`Pronađena prijava za ${data[0].company_name}`);
      navigate({ to: `/izlagaci/dashboard/${data[0].id}` as any });
    }
  };

  return (
    <div className="min-h-screen bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Portal za Izlagače
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-foreground">
            Pronađite vaš Izlagački Dashboard
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Unesite PIB vaše kompanije, e-mail adresu sa kojom ste poslali materijale ili naziv kompanije kako biste pregledali i preuzeli vaše uskladištene fajlove i pratili status pripreme.
          </p>
        </div>

        {/* Lookup Card */}
        <div className="rounded-3xl border bg-card p-6 sm:p-8 shadow-sm space-y-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Unesite PIB (npr. 101234567) ili E-mail..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-11 h-12 text-base rounded-xl font-mono"
                  required
                />
              </div>
              <Button type="submit" size="lg" disabled={isSearching} className="h-12 px-6 font-bold rounded-xl gap-2 shadow-sm">
                {isSearching ? "Pretraga..." : "Pronađi Dashboard"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Results List */}
          {results !== null && (
            <div className="space-y-3 pt-4 border-t">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Pronađeni rezultati ({results.length}):
              </p>

              {results.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm bg-surface rounded-2xl border border-dashed">
                  Nema pronađenih materijala za zadati upit. Proverite tačnost PIB-a ili pošaljite novu prijavu.
                </div>
              ) : (
                <div className="space-y-2">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      to={`/izlagaci/dashboard/${item.id}` as any}
                      className="block rounded-2xl border bg-surface p-4 hover:border-accent hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-xl bg-card border flex items-center justify-center text-accent shrink-0">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <div className="truncate">
                            <p className="font-bold text-foreground text-sm group-hover:text-accent transition-colors truncate">
                              {item.company_name}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-2">
                              <span>{item.event_name || "Sajam"}</span>
                              {item.pib && <span>• PIB: {item.pib}</span>}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="outline" className="text-[11px] font-bold">
                            {item.status}
                          </Badge>
                          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* CTA to submit */}
        <div className="rounded-2xl border bg-muted/30 p-6 text-center space-y-3">
          <h3 className="font-bold text-base text-foreground">Još uvek niste poslali promo materijal?</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Predstavite vašu firmu u sajamskom katalogu i na zvaničnim društvenim mrežama Šumadija sajma.
          </p>
          <Button asChild variant="outline" className="rounded-xl gap-2 text-xs font-semibold">
            <Link to="/izlagaci/promo-materijali">
              <UploadCloud className="h-4 w-4 text-accent" />
              Popuni formular za dostavu materijala
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
