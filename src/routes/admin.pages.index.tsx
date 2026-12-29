import { createFileRoute, Link } from "@tanstack/react-router";
import { getPages, createPage, updatePageStatus, updatePageCategory, getPagePublicUrl, PageWithTranslation } from "@/lib/api/pages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Edit2, 
  Globe, 
  FileText, 
  Folder, 
  FolderPlus, 
  FolderOpen, 
  ChevronDown, 
  Check, 
  CheckCircle2, 
  Clock, 
  FileEdit, 
  Archive, 
  ThumbsUp, 
  Search,
  Tag,
  Sparkles,
  Wand2,
  ExternalLink
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/admin/pages/")({
  component: AdminPages,
});

type PublishStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

const STATUS_CONFIG: Record<
  PublishStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PUBLISHED: {
    label: "OBJAVLJENO",
    description: "Javno dostupno na sajtu",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  DRAFT: {
    label: "NACRT",
    description: "Radna verzija u CMS-u",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: FileEdit,
  },
  REVIEW: {
    label: "NA PREGLEDU",
    description: "Čeka proveru pre objave",
    badgeClass: "bg-sky-500/15 text-sky-600 hover:bg-sky-500/25 border-sky-500/30",
    icon: Clock,
  },
  APPROVED: {
    label: "ODOBRENO",
    description: "Odobreno za objavljivanje",
    badgeClass: "bg-purple-500/15 text-purple-600 hover:bg-purple-500/25 border-purple-500/30",
    icon: ThumbsUp,
  },
  ARCHIVED: {
    label: "ARHIVIRANO",
    description: "Arhivirano i sakriveno",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_EXHIBITOR_SLUGS = [
  "uredjenje",
  "oprema",
  "prikljucci",
  "av-oprema",
  "bezbednost",
  "parking",
  "logistika",
  "reklame",
  "ocenjivanje",
];

const DEFAULT_CATEGORIES = ["O sajmu", "Izlagači", "Posetioci", "Prostor i Usluge", "Dokumenti"];

export { getPagePublicUrl };

function getPageCategory(page: PageWithTranslation): string {
  const metaCategory = page.translation?.seo_metadata?.category;
  if (metaCategory && metaCategory.trim() !== "") {
    return metaCategory.trim();
  }
  if (DEFAULT_EXHIBITOR_SLUGS.includes(page.slug)) {
    return "Izlagači";
  }
  return "Nekategorisano";
}

function AdminPages() {
  const [pages, setPages] = useState<PageWithTranslation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);
  
  const [newPageData, setNewPageData] = useState({ title: "", slug: "", category: "Izlagači" });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_page_categories");
      return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    } catch {
      return DEFAULT_CATEGORIES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("date-desc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setIsLoading(true);
    const data = await getPages();
    setPages(data);
    setIsLoading(false);
  };

  // Collect all unique categories from pages + custom categories list
  const allCategories = useMemo(() => {
    const fromPages = pages.map((p) => getPageCategory(p));
    const combined = Array.from(new Set([...customCategories, ...fromPages])).filter(Boolean);
    return combined.sort((a, b) => {
      if (a === "Nekategorisano") return 1;
      if (b === "Nekategorisano") return -1;
      return a.localeCompare(b);
    });
  }, [pages, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: pages.length };
    pages.forEach((p) => {
      const cat = getPageCategory(p);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [pages]);

  const handleGenerateSlug = (title: string) => {
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/đ/g, "dj")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setNewPageData((prev) => ({ ...prev, title, slug }));
  };

  const createNewPage = async (openInVisualBuilder: boolean) => {
    if (!newPageData.title || !newPageData.slug) {
      toast.error("Unesite naslov i slug");
      return;
    }

    const { data, error } = await createPage(
      newPageData.slug,
      newPageData.title,
      newPageData.category === "Nekategorisano" ? "" : newPageData.category
    );

    if (error || !data) {
      toast.error("Greška pri kreiranju stranice: " + (error?.message || "Nepoznata greška"));
      return;
    }

    const builderUrl = `/builder/${data.id}`;
    if (openInVisualBuilder && typeof window !== "undefined") {
      window.open(builderUrl, "_blank", "noopener,noreferrer");
    }

    toast.success("Stranica uspešno kreirana!", {
      description: openInVisualBuilder
        ? "Visual Builder je otvoren u novom tabu."
        : `Kategorija: ${newPageData.category || "Nekategorisano"}`,
      action: {
        label: "Otvori u Builderu",
        onClick: () => {
          if (typeof window !== "undefined") {
            window.open(builderUrl, "_blank", "noopener,noreferrer");
          }
        },
      },
    });
    setIsDialogOpen(false);
    setNewPageData({ title: "", slug: "", category: "Izlagači" });
    fetchPages();
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    await createNewPage(false);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      toast.error("Unesite naziv kategorije");
      return;
    }
    if (allCategories.includes(trimmed)) {
      toast.info("Kategorija već postoji");
      setIsNewCategoryDialogOpen(false);
      setSelectedCategory(trimmed);
      return;
    }
    const updated = [...customCategories, trimmed];
    setCustomCategories(updated);
    try {
      localStorage.setItem("cms_page_categories", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    toast.success(`Kategorija "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  // Quick Status Change handler
  const handleStatusChange = async (page: PageWithTranslation, newStatus: PublishStatus) => {
    const oldStatus = page.translation?.status || "DRAFT";
    if (oldStatus === newStatus) return;

    setUpdatingStatusId(page.id);

    // Optimistic UI update
    setPages((prev) =>
      prev.map((p) => {
        if (p.id === page.id && p.translation) {
          return {
            ...p,
            translation: {
              ...p.translation,
              status: newStatus,
              published_at: newStatus === "PUBLISHED" ? new Date().toISOString() : null,
            },
          };
        }
        return p;
      })
    );

    const { error } = await updatePageStatus(page.id, newStatus);
    setUpdatingStatusId(null);

    if (error) {
      toast.error("Greška pri promeni statusa: " + error.message);
      // Revert if error
      fetchPages();
    } else {
      const config = STATUS_CONFIG[newStatus];
      toast.success(`Status promenjen u: ${config.label}`, {
        description: `Stranica "${page.translation?.title || page.slug}" je ažurirana.`,
      });
    }
  };

  // Quick Category Change handler
  const handleCategoryChange = async (page: PageWithTranslation, newCategory: string) => {
    const currentCat = getPageCategory(page);
    if (currentCat === newCategory) return;

    setUpdatingCategoryId(page.id);

    const catToSave = newCategory === "Nekategorisano" ? "" : newCategory;

    // Optimistic UI update
    setPages((prev) =>
      prev.map((p) => {
        if (p.id === page.id && p.translation) {
          return {
            ...p,
            translation: {
              ...p.translation,
              seo_metadata: {
                ...(p.translation.seo_metadata || {}),
                category: catToSave,
              },
            },
          };
        }
        return p;
      })
    );

    const { error } = await updatePageCategory(page.id, catToSave);
    setUpdatingCategoryId(null);

    if (error) {
      toast.error("Greška pri promeni kategorije: " + error.message);
      fetchPages();
    } else {
      toast.success(`Kategorija ažurirana: ${newCategory}`, {
        description: `Stranica "${page.translation?.title || page.slug}" je premeštena u folder "${newCategory}".`,
      });
    }
  };

  // Filter and sort pages
  const filteredAndSortedPages = useMemo(() => {
    let result = [...pages];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((p) => getPageCategory(p) === selectedCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((p) => {
        const title = (p.translation?.title || "").toLowerCase();
        const slug = (p.slug || "").toLowerCase();
        const cat = getPageCategory(p).toLowerCase();
        return title.includes(q) || slug.includes(q) || cat.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      const titleA = (a.translation?.title || "").toLowerCase();
      const titleB = (b.translation?.title || "").toLowerCase();

      switch (sortOrder) {
        case "date-asc":
          return dateA - dateB;
        case "date-desc":
          return dateB - dateA;
        case "name-asc":
          return titleA.localeCompare(titleB);
        case "name-desc":
          return titleB.localeCompare(titleA);
        default:
          return 0;
      }
    });
  }, [pages, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Stranice (CMS)</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {pages.length} {pages.length === 1 ? "stranica" : "stranica"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Organizujte i uređujte generičke stranice sajta po kategorijama/folderima.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="gap-2 border-primary/40 text-primary hover:bg-primary/10 shadow-sm"
          >
            <a href="/builder/demo" target="_blank" rel="noopener noreferrer">
              <Wand2 className="h-4 w-4 text-accent" />
              <span>Visual Builder (Demo)</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </Button>

          <Button 
            variant="outline" 
            onClick={() => setIsNewCategoryDialogOpen(true)}
            className="gap-2 shadow-sm"
          >
            <FolderPlus className="h-4 w-4 text-accent" />
            Nova Kategorija
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-sm">
                <Plus className="h-4 w-4" />
                Nova Stranica
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kreiranje nove CMS stranice</DialogTitle>
                <DialogDescription>
                  Unesite naslov, slug putanju i kategoriju za sortiranje.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreatePage} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="pageTitle">Naslov Stranice (Srpski)</Label>
                  <Input 
                    id="pageTitle" 
                    value={newPageData.title} 
                    onChange={(e) => handleGenerateSlug(e.target.value)} 
                    placeholder="npr. Tehnički uslovi"
                    autoFocus
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="pageSlug">URL Slug (Putanja)</Label>
                  <div className="flex items-center">
                    <span className="bg-muted border border-r-0 px-3 py-2 rounded-l-md text-sm text-muted-foreground h-10">
                      /
                    </span>
                    <Input 
                      id="pageSlug" 
                      className="rounded-l-none"
                      value={newPageData.slug} 
                      onChange={(e) => setNewPageData({ ...newPageData, slug: e.target.value })} 
                      placeholder="tehnicki-uslovi"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Ova putanja određuje web adresu stranice (npr. /tehnicki-uslovi).
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pageCategory">Kategorija / Folder za sortiranje</Label>
                  <Select 
                    value={newPageData.category} 
                    onValueChange={(val) => setNewPageData({ ...newPageData, category: val })}
                  >
                    <SelectTrigger id="pageCategory">
                      <SelectValue placeholder="Izaberite kategoriju" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          📁 {cat}
                        </SelectItem>
                      ))}
                      <SelectItem value="Nekategorisano">
                        Bez kategorije (Nekategorisano)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground">
                    Kategorije služe samo za preglednost u CMS-u i ne menjaju URL stranice.
                  </p>
                </div>

                <DialogFooter className="pt-2 flex flex-col-reverse sm:flex-row gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Odustani
                  </Button>
                  <Button type="submit" variant="secondary">
                    Samo kreiraj
                  </Button>
                  <Button
                    type="button"
                    onClick={() => createNewPage(true)}
                    className="gap-1.5"
                  >
                    <Wand2 className="h-4 w-4 text-accent" />
                    Kreiraj i uredi u Builderu
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Category Folders Navigation Bar */}
      <div className="bg-surface/50 border rounded-xl p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5 text-accent" />
            Folderi i Kategorije
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Sve stranice (${pages.length})` 
              : `Prikazano: ${selectedCategory} (${categoryCounts[selectedCategory] || 0})`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedCategory === "ALL" ? "default" : "outline"}
            onClick={() => setSelectedCategory("ALL")}
            className="h-8 rounded-lg text-xs gap-1.5"
          >
            <FileText className="h-3.5 w-3.5" />
            Sve stranice
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {pages.length}
            </span>
          </Button>

          {allCategories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const isSelected = selectedCategory === cat;
            return (
              <Button
                key={cat}
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat)}
                className={`h-8 rounded-lg text-xs gap-1.5 ${
                  !isSelected && count > 0 ? "border-dashed" : ""
                }`}
              >
                <Folder className={`h-3.5 w-3.5 ${isSelected ? "" : "text-amber-500"}`} />
                {cat}
                <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected 
                    ? "bg-primary-foreground/20 text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  {count}
                </span>
              </Button>
            );
          })}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsNewCategoryDialogOpen(true)}
            className="h-8 rounded-lg text-xs gap-1 text-muted-foreground hover:text-foreground border border-dashed border-border/80"
          >
            <Plus className="h-3.5 w-3.5" />
            Dodaj folder
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Pretraži stranice po naslovu ili slug-u..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sortiranje:</span>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-[180px] h-10">
              <SelectValue placeholder="Sortiraj po..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-desc">Najnovije prvo</SelectItem>
              <SelectItem value="date-asc">Najstarije prvo</SelectItem>
              <SelectItem value="name-asc">Naziv (A-Z)</SelectItem>
              <SelectItem value="name-desc">Naziv (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Pages Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="min-w-[200px] max-w-[280px]">Naslov</TableHead>
              <TableHead>Kategorija</TableHead>
              <TableHead className="hidden md:table-cell">Putanja</TableHead>
              <TableHead className="hidden xl:table-cell">Datum</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-spin text-muted-foreground" />
                    Učitavanje stranica...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredAndSortedPages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih stranica</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema dodeljenih stranica.`
                        : "Nema kreiranih stranica u sistemu."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve stranice
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedPages.map((page) => {
                const currentCategory = getPageCategory(page);
                const currentStatus = (page.translation?.status || "DRAFT") as PublishStatus;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.DRAFT;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={page.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Title */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <a
                              href={`/builder/${page.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium hover:text-accent hover:underline transition-colors truncate block max-w-[230px]"
                              title="Otvori u Visual Builderu (novi tab)"
                            >
                              {page.translation?.title || "Bez naslova"}
                            </a>
                            {page.translation?.seo_metadata?.editor === "visual" && (
                              <Badge
                                variant="secondary"
                                className="text-[9px] px-1.5 py-0 h-4 shrink-0 bg-accent/15 text-accent border border-accent/30"
                              >
                                Builder
                              </Badge>
                            )}
                          </div>
                          <div className="text-[11px] text-muted-foreground md:hidden">
                            /{page.slug}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category Folder with Quick Move Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingCategoryId === page.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Folder className="h-3 w-3 text-amber-500 shrink-0" />
                            <span className="truncate max-w-[130px]">{currentCategory}</span>
                            <ChevronDown className="h-3 w-3 opacity-50 shrink-0 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-52">
                          <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" /> Prebaci u folder:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {allCategories.map((cat) => (
                            <DropdownMenuItem
                              key={cat}
                              onClick={() => handleCategoryChange(page, cat)}
                              className="text-xs gap-2 cursor-pointer flex items-center justify-between"
                            >
                              <span className="flex items-center gap-1.5">
                                <Folder className="h-3.5 w-3.5 text-amber-500" />
                                {cat}
                              </span>
                              {currentCategory === cat && (
                                <Check className="h-3.5 w-3.5 text-primary" />
                              )}
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setIsNewCategoryDialogOpen(true);
                            }}
                            className="text-xs gap-2 text-accent cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Kreiraj novu kategoriju...
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                    {/* Slug */}
                    <TableCell className="hidden md:table-cell">
                      <div
                        className="flex items-center text-xs text-muted-foreground bg-muted/50 w-fit max-w-[150px] px-2 py-1 rounded border border-border/40"
                        title={`/${page.slug}`}
                      >
                        <Globe className="h-3 w-3 mr-1 opacity-70 shrink-0" />
                        <span className="truncate">/{page.slug}</span>
                      </div>
                    </TableCell>

                    {/* Date */}
                    <TableCell className="hidden xl:table-cell text-muted-foreground text-xs whitespace-nowrap">
                      {new Date(page.created_at).toLocaleDateString("sr-RS")}
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === page.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 ${statusConfig.badgeClass}`}
                            title="Kliknite da promenite status objave"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusConfig.label}</span>
                            <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Promeni status objave:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          
                          {(Object.keys(STATUS_CONFIG) as PublishStatus[]).map((st) => {
                            const conf = STATUS_CONFIG[st];
                            const ItemIcon = conf.icon;
                            const isCurrent = currentStatus === st;

                            return (
                              <DropdownMenuItem
                                key={st}
                                onClick={() => handleStatusChange(page, st)}
                                className="flex items-center justify-between gap-2 text-xs py-2 cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`p-1 rounded-md border ${conf.badgeClass}`}>
                                    <ItemIcon className="h-3 w-3" />
                                  </span>
                                  <div>
                                    <p className="font-semibold">{conf.label}</p>
                                    <p className="text-[10px] text-muted-foreground">{conf.description}</p>
                                  </div>
                                </div>
                                {isCurrent && <Check className="h-4 w-4 text-primary shrink-0" />}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="h-8 px-2.5 text-xs font-semibold text-primary border-primary/30 hover:bg-primary/10 gap-1"
                          title="Otvori u Visual Builderu u novom tabu"
                        >
                          <a href={`/builder/${page.id}`} target="_blank" rel="noopener noreferrer">
                            <Wand2 className="h-3.5 w-3.5 text-accent" />
                            <span>Builder</span>
                          </a>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-8 px-2 text-xs font-medium text-foreground hover:bg-muted gap-1"
                          title="Klasičan CMS editor"
                        >
                          <Link to="/admin/pages/$id" params={{ id: page.id }}>
                            <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="hidden 2xl:inline">Uredi</span>
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className="h-8 w-8 text-muted-foreground hover:text-accent"
                          title="Otvori javnu stranicu na sajtu"
                        >
                          <a
                            href={getPagePublicUrl(page.slug)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Otvori javnu stranicu"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal: Create New Category Dialog */}
      <Dialog open={isNewCategoryDialogOpen} onOpenChange={setIsNewCategoryDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-accent" />
              Nova Kategorija / Folder
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju za grupisanje stranica u CMS-u. Ovo ne menja URL stranica.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Naziv Kategorije</Label>
              <Input 
                id="categoryName"
                placeholder="npr. Pravna dokumenta, Manifestacije, Posetioci..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">💡 Postojeće kategorije:</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {allCategories.map((c) => (
                  <Badge key={c} variant="secondary" className="text-[11px] font-normal">
                    📁 {c}
                  </Badge>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsNewCategoryDialogOpen(false)}>
                Odustani
              </Button>
              <Button type="submit">
                Kreiraj Kategoriju
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
