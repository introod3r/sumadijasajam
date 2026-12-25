import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { 
  getAdminNewsList, 
  createAdminNews, 
  updateAdminNewsStatus, 
  updateAdminNewsCategory, 
  NewsWithTranslation 
} from "@/lib/api/news";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Edit2, 
  Globe, 
  Newspaper, 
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
  Star,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { syncLatestNewsFn } from "@/lib/api/syncNews";
import { supabase } from "@/integrations/supabase/client";
import { getCmsCategories, addCmsCategory } from "@/lib/api/cmsCategories";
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

export const Route = createFileRoute("/admin/news/")({
  component: AdminNewsIndex,
});

type PublishStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

const STATUS_CONFIG: Record<
  PublishStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PUBLISHED: {
    label: "OBJAVLJENO",
    description: "Javno objavljeno na sajtu",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  DRAFT: {
    label: "NACRT",
    description: "Radna verzija vesti",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: FileEdit,
  },
  REVIEW: {
    label: "NA PREGLEDU",
    description: "Čeka uredničku proveru",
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
    description: "Arhivirano iz javnosti",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_NEWS_CATEGORIES = [
  "Vesti",
  "Saopštenja",
  "Najave sajmova",
  "Izveštaji",
  "Mediji i PR"
];

function getNewsCategory(item: NewsWithTranslation): string {
  if (item.category && item.category.trim() !== "") {
    return item.category.trim();
  }
  const metaCat = item.translation?.seo_metadata?.category;
  if (metaCat && metaCat.trim() !== "") {
    return metaCat.trim();
  }
  return "Vesti";
}

function AdminNewsIndex() {
  const router = useRouter();
  const [newsList, setNewsList] = useState<NewsWithTranslation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);

  const [newNewsData, setNewNewsData] = useState({ title: "", slug: "", category: "Vesti" });
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_news_categories");
      return saved ? JSON.parse(saved) : DEFAULT_NEWS_CATEGORIES;
    } catch {
      return DEFAULT_NEWS_CATEGORIES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("date-desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [isSyncingWp, setIsSyncingWp] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);

  useEffect(() => {
    fetchNews();
    getCmsCategories("news", DEFAULT_NEWS_CATEGORIES).then((cats) => {
      setCustomCategories(cats);
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, sortOrder, pageSize]);

  const handleSyncFromWp = async () => {
    setIsSyncingWp(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      const res = await syncLatestNewsFn({ data: { accessToken } });
      if (res.error) {
        toast.error("Greška pri povlačenju vesti: " + res.error);
      } else if (res.inserted > 0) {
        toast.success(`Uvezeno ${res.inserted} novih vesti sa sajta!`);
        await fetchNews();
      } else {
        toast.info("Sve vesti su već ažurirane (nema novih objava).");
      }
    } catch (err: any) {
      toast.error("Greška pri sinhronizaciji: " + (err?.message || ""));
    } finally {
      setIsSyncingWp(false);
    }
  };

  const fetchNews = async () => {
    setIsLoading(true);
    const data = await getAdminNewsList();
    setNewsList(data);
    setIsLoading(false);
  };

  // Collect all unique categories
  const allCategories = useMemo(() => {
    const fromNews = newsList.map((n) => getNewsCategory(n));
    const combined = Array.from(new Set([...customCategories, ...fromNews])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [newsList, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: newsList.length };
    newsList.forEach((n) => {
      const cat = getNewsCategory(n);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [newsList]);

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
    setNewNewsData((prev) => ({ ...prev, title, slug }));
  };

  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNewsData.title || !newNewsData.slug) {
      toast.error("Unesite naslov i slug");
      return;
    }
    
    const { data, error } = await createAdminNews(
      newNewsData.slug, 
      newNewsData.title,
      newNewsData.category
    );

    if (error) {
      toast.error("Greška pri kreiranju vesti: " + error.message);
    } else {
      toast.success("Vest uspešno kreirana!", {
        description: `Kategorija: ${newNewsData.category}`,
      });
      setIsDialogOpen(false);
      setNewNewsData({ title: "", slug: "", category: "Vesti" });
      router.navigate({ to: "/admin/news/$id", params: { id: data.id } });
    }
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
    addCmsCategory("news", trimmed, updated.length);
    toast.success(`Kategorija vesti "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  // Quick Status Change handler
  const handleStatusChange = async (item: NewsWithTranslation, newStatus: PublishStatus) => {
    const oldStatus = item.translation?.status || "DRAFT";
    if (oldStatus === newStatus) return;

    setUpdatingStatusId(item.id);

    // Optimistic UI update
    setNewsList((prev) =>
      prev.map((n) => {
        if (n.id === item.id && n.translation) {
          return {
            ...n,
            translation: {
              ...n.translation,
              status: newStatus,
            },
          };
        }
        return n;
      })
    );

    const { error } = await updateAdminNewsStatus(item.id, newStatus);
    setUpdatingStatusId(null);

    if (error) {
      toast.error("Greška pri promeni statusa: " + error.message);
      fetchNews();
    } else {
      const config = STATUS_CONFIG[newStatus];
      toast.success(`Status promenjen u: ${config.label}`, {
        description: `Vest "${item.translation?.title || item.slug}" je ažurirana.`,
      });
    }
  };

  // Quick Category Change handler
  const handleCategoryChange = async (item: NewsWithTranslation, newCategory: string) => {
    const currentCat = getNewsCategory(item);
    if (currentCat === newCategory) return;

    setUpdatingCategoryId(item.id);

    // Optimistic UI update
    setNewsList((prev) =>
      prev.map((n) => {
        if (n.id === item.id) {
          return {
            ...n,
            category: newCategory,
          };
        }
        return n;
      })
    );

    const { error } = await updateAdminNewsCategory(item.id, newCategory);
    setUpdatingCategoryId(null);

    if (error) {
      toast.error("Greška pri promeni kategorije: " + error.message);
      fetchNews();
    } else {
      toast.success(`Kategorija ažurirana: ${newCategory}`, {
        description: `Vest "${item.translation?.title || item.slug}" je premeštena u kategoriju "${newCategory}".`,
      });
    }
  };

  // Filter and sort news
  const filteredAndSortedNews = useMemo(() => {
    let result = [...newsList];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((n) => getNewsCategory(n) === selectedCategory);
    }

    // Filter by Search Query (debounced)
    if (debouncedSearch.trim() !== "") {
      const q = debouncedSearch.toLowerCase().trim();
      result = result.filter((n) => {
        const title = (n.translation?.title || "").toLowerCase();
        const slug = (n.slug || "").toLowerCase();
        const cat = getNewsCategory(n).toLowerCase();
        return title.includes(q) || slug.includes(q) || cat.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const dateA = new Date(a.publish_date || a.created_at).getTime();
      const dateB = new Date(b.publish_date || b.created_at).getTime();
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
  }, [newsList, selectedCategory, debouncedSearch, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedNews.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedNews = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedNews.slice(start, start + pageSize);
  }, [filteredAndSortedNews, safePage, pageSize]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Vesti (CMS)</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {newsList.length} {newsList.length === 1 ? "vest" : "vesti"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte vestima, saopštenjima za medije i kategorijama objava.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handleSyncFromWp}
            disabled={isSyncingWp}
            className="gap-2 shadow-sm"
            title="Preuzmi nove članke iz kategorije Vesti sa sumadijasajam.rs"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncingWp ? "animate-spin" : ""}`} />
            {isSyncingWp ? "Sinhronizacija..." : "Povuci vesti"}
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
                Nova Vest
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kreiranje nove vesti</DialogTitle>
                <DialogDescription>
                  Unesite naslov, slug i kategoriju za novo saopštenje ili vest.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateNews} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="newsTitle">Naslov Vesti (Srpski)</Label>
                  <Input 
                    id="newsTitle" 
                    value={newNewsData.title} 
                    onChange={(e) => handleGenerateSlug(e.target.value)} 
                    placeholder="npr. Otvoren sajam poljoprivrede 2026"
                    autoFocus
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="newsSlug">URL Slug (Putanja)</Label>
                  <div className="flex items-center">
                    <span className="bg-muted border border-r-0 px-3 py-2 rounded-l-md text-sm text-muted-foreground h-10">
                      /vesti/
                    </span>
                    <Input 
                      id="newsSlug" 
                      className="rounded-l-none"
                      value={newNewsData.slug} 
                      onChange={(e) => setNewNewsData({ ...newNewsData, slug: e.target.value })} 
                      placeholder="otvoren-sajam-poljoprivrede-2026"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newsCategory">Kategorija / Folder</Label>
                  <Select 
                    value={newNewsData.category} 
                    onValueChange={(val) => setNewNewsData({ ...newNewsData, category: val })}
                  >
                    <SelectTrigger id="newsCategory">
                      <SelectValue placeholder="Izaberite kategoriju" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          📁 {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Odustani
                  </Button>
                  <Button type="submit">Sačuvaj i nastavi na uređivanje</Button>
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
            Kategorije Vesti
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Sve vesti (${newsList.length})` 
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
            <Newspaper className="h-3.5 w-3.5" />
            Sve vesti
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {newsList.length}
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
            placeholder="Pretraži po naslovu, slug-u, kategoriji..." 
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

      {/* News Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[300px]">Naslov</TableHead>
              <TableHead>Kategorija / Folder</TableHead>
              <TableHead>Datum objave</TableHead>
              <TableHead>Istaknuto</TableHead>
              <TableHead className="min-w-[180px]">Status (Prevod)</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-spin text-muted-foreground" />
                    Učitavanje vesti...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredAndSortedNews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih vesti</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema objavljenih vesti.`
                        : "Nema kreiranih vesti u bazi."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve vesti
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedNews.map((item) => {
                const currentCategory = getNewsCategory(item);
                const currentStatus = (item.translation?.status || "DRAFT") as PublishStatus;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.DRAFT;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={item.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Title */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <Newspaper className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <Link 
                            to="/admin/news/$id" 
                            params={{ id: item.id }}
                            className="font-medium hover:text-accent hover:underline transition-colors truncate block"
                          >
                            {item.translation?.title || "Bez naslova"}
                          </Link>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
                            <Globe className="h-3 w-3 opacity-60" />
                            /{item.slug}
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
                            disabled={updatingCategoryId === item.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Folder className="h-3 w-3 text-amber-500 shrink-0" />
                            <span className="truncate max-w-[130px]">{currentCategory}</span>
                            <ChevronDown className="h-3 w-3 opacity-50 shrink-0 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" /> Promeni kategoriju vesti:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {allCategories.map((cat) => (
                            <DropdownMenuItem
                              key={cat}
                              onClick={() => handleCategoryChange(item, cat)}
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

                    {/* Publish Date */}
                    <TableCell className="text-xs text-muted-foreground">
                      {item.publish_date ? new Date(item.publish_date).toLocaleDateString("sr-RS") : "-"}
                    </TableCell>

                    {/* Featured */}
                    <TableCell>
                      {item.featured ? (
                        <Badge className="bg-amber-500/15 text-amber-600 border-amber-500/30 text-[11px] gap-1 font-normal">
                          <Star className="h-3 w-3 fill-amber-500" /> Istaknuto
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Standard</span>
                      )}
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === item.id}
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
                                onClick={() => handleStatusChange(item, st)}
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
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        asChild 
                        className="opacity-70 group-hover:opacity-100 transition-opacity hover:bg-surface"
                      >
                        <Link to="/admin/news/$id" params={{ id: item.id }}>
                          <Edit2 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          <span className="sr-only">Izmeni</span>
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Bar */}
      {!isLoading && filteredAndSortedNews.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-xs">
          <div className="flex items-center gap-3 text-muted-foreground">
            <span>
              Prikazano{" "}
              <strong className="text-foreground">
                {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredAndSortedNews.length)}
              </strong>{" "}
              od <strong className="text-foreground">{filteredAndSortedNews.length}</strong> vesti
            </span>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
              <SelectTrigger className="h-8 w-[100px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="25">25 / str.</SelectItem>
                <SelectItem value="50">50 / str.</SelectItem>
                <SelectItem value="100">100 / str.</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Prethodna
            </Button>
            <span className="font-mono px-2 text-muted-foreground">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Sledeća
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal: Create New Category Dialog */}
      <Dialog open={isNewCategoryDialogOpen} onOpenChange={setIsNewCategoryDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-accent" />
              Nova Kategorija Vesti
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju / folder za raspodelu vesti i PR saopštenja.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="newsCategoryName">Naziv Kategorije</Label>
              <Input 
                id="newsCategoryName"
                placeholder="npr. Saopštenja, Izveštaji, PR..."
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
