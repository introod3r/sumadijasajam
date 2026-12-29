import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Pencil, 
  Trash2, 
  Folder, 
  FolderPlus, 
  FolderOpen, 
  ChevronDown, 
  Check, 
  Clock, 
  FileEdit, 
  Archive, 
  ThumbsUp, 
  Search, 
  Tag, 
  Image as ImageIcon,
  CalendarSync,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  getAdminHeroesList, 
  deleteAdminHero, 
  setActiveHero, 
  HeroCampaignWithTranslation, 
  createAdminHero,
  updateAdminHero,
  syncAutoHeroCampaignFromEvent
} from "@/lib/api/hero";
import { getEvents } from "@/lib/api/events";
import type { FairEvent } from "@/data/types";
import { getFullMediaUrl, getOptimizedMediaUrl } from "@/lib/api/storage";

export const Route = createFileRoute("/admin/hero/")({
  component: AdminHeroIndex,
});

type PublishStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

const STATUS_CONFIG: Record<
  PublishStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PUBLISHED: {
    label: "OBJAVLJENO",
    description: "Spremno za prikaz na sajtu",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  DRAFT: {
    label: "NACRT",
    description: "Radna verzija kampanje",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: FileEdit,
  },
  REVIEW: {
    label: "NA PREGLEDU",
    description: "Čeka odobrenje za aktivaciju",
    badgeClass: "bg-sky-500/15 text-sky-600 hover:bg-sky-500/25 border-sky-500/30",
    icon: Clock,
  },
  APPROVED: {
    label: "ODOBRENO",
    description: "Odobreno za rotaciju",
    badgeClass: "bg-purple-500/15 text-purple-600 hover:bg-purple-500/25 border-purple-500/30",
    icon: ThumbsUp,
  },
  ARCHIVED: {
    label: "ARHIVIRANO",
    description: "Završena kampanja",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_HERO_CATEGORIES = [
  "Glavne sajamske",
  "Sezonske promocije",
  "Specijalni događaji",
  "Partneri i pokrovitelji"
];

function getHeroCategory(c: HeroCampaignWithTranslation): string {
  const badge = c.translation?.badge;
  if (badge && badge.trim() !== "") {
    return badge.trim();
  }
  return "Glavne sajamske";
}

function AdminHeroIndex() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<HeroCampaignWithTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);

  const [newCampaignTitle, setNewCampaignTitle] = useState("");
  const [newCampaignCategory, setNewCampaignCategory] = useState("Glavne sajamske");
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_hero_categories");
      return saved ? JSON.parse(saved) : DEFAULT_HERO_CATEGORIES;
    } catch {
      return DEFAULT_HERO_CATEGORIES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("date-desc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);
  const [nextEvent, setNextEvent] = useState<FairEvent | null>(null);
  const [syncingCalendar, setSyncingCalendar] = useState(false);
  const didAutoSyncRef = useRef(false);

  const fetchCampaigns = async () => {
    setLoading(true);
    const data = await getAdminHeroesList();
    setCampaigns(data);
    setLoading(false);
  };

  const getNextUpcomingEvent = async (): Promise<FairEvent | null> => {
    const allEvents = await getEvents("sr-Latn");
    const todayStr = new Date().toISOString().split("T")[0]!;
    const upcoming = allEvents
      .filter((e) => e.status !== "zavrsen" && e.endDate >= todayStr)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    return upcoming[0] || null;
  };

  const handleSyncFromCalendar = async (force: boolean = true, silent: boolean = false) => {
    setSyncingCalendar(true);
    const targetEvent = nextEvent || (await getNextUpcomingEvent());
    setNextEvent(targetEvent);

    if (!targetEvent) {
      setSyncingCalendar(false);
      if (!silent) toast.info("Trenutno nema predstojećih manifestacija u kalendaru.");
      return;
    }

    const result = await syncAutoHeroCampaignFromEvent(targetEvent, { force });
    setSyncingCalendar(false);

    if (result.action === "error") {
      if (!silent) {
        toast.error("Greška pri sinhronizaciji sa kalendarom: " + (result.error?.message || ""));
      }
      return;
    }

    if (result.action === "created") {
      toast.success(`Kreirana Hero kampanja iz kalendara: ${targetEvent.title}`, {
        description: "Prethodna kampanja je sačuvana kao neaktivna.",
      });
      await fetchCampaigns();
    } else if (result.action === "updated") {
      toast.success(`Hero kampanja sinhronizovana: ${targetEvent.title}`);
      await fetchCampaigns();
    } else if (result.action === "noop" && !silent) {
      toast.info(`Hero kampanja „${targetEvent.title}” je već aktuelna.`);
    }
  };

  useEffect(() => {
    if (didAutoSyncRef.current) return;
    didAutoSyncRef.current = true;

    (async () => {
      setLoading(true);
      const [heroes, upcomingNext] = await Promise.all([
        getAdminHeroesList(),
        getNextUpcomingEvent(),
      ]);
      setNextEvent(upcomingNext);
      setCampaigns(heroes);
      setLoading(false);

      if (upcomingNext) {
        const res = await syncAutoHeroCampaignFromEvent(upcomingNext, { force: false });
        if (res.action === "created") {
          toast.success(`Automatski kreirana Hero kampanja: ${upcomingNext.title}`, {
            description: "Sinhronizovano sa kalendarom sajmova.",
          });
          const refreshed = await getAdminHeroesList();
          setCampaigns(refreshed);
        } else if (res.action === "updated") {
          const refreshed = await getAdminHeroesList();
          setCampaigns(refreshed);
        }
      }
    })();
  }, []);

  // Collect all unique categories
  const allCategories = useMemo(() => {
    const fromHeroes = campaigns.map((c) => getHeroCategory(c));
    const combined = Array.from(new Set([...customCategories, ...fromHeroes])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [campaigns, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: campaigns.length };
    campaigns.forEach((c) => {
      const cat = getHeroCategory(c);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [campaigns]);

  const handleCreateNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaignTitle.trim()) {
      toast.error("Unesite naziv kampanje");
      return;
    }
    const { data, error } = await createAdminHero(newCampaignTitle.trim(), "sr-Latn", newCampaignCategory);
    if (error || !data) {
      toast.error("Greška pri kreiranju kampanje: " + (error?.message || "Nepoznata greška"));
      return;
    }

    toast.success("Nova kampanja je uspešno kreirana.", {
      description: `Kategorija: ${newCampaignCategory}`,
    });
    setIsDialogOpen(false);
    setNewCampaignTitle("");
    router.navigate({ to: "/admin/hero/$id", params: { id: data.id } });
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
      localStorage.setItem("cms_hero_categories", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    toast.success(`Kategorija kampanja "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteAdminHero(id);
    if (error) {
      toast.error("Greška pri brisanju kampanje.");
    } else {
      toast.success("Kampanja obrisana.");
      fetchCampaigns();
    }
  };

  const handleSetActive = async (id: string) => {
    const { error } = await setActiveHero(id);
    if (error) {
      toast.error("Greška pri aktiviranju kampanje.");
    } else {
      toast.success("Kampanja je uspešno postavljena kao aktivna na naslovnoj strani!");
      fetchCampaigns();
    }
  };

  // Quick Category Change
  const handleCategoryChange = async (c: HeroCampaignWithTranslation, newCategory: string) => {
    const currentCat = getHeroCategory(c);
    if (currentCat === newCategory) return;

    setUpdatingCategoryId(c.id);

    // Optimistic UI update
    setCampaigns((prev) =>
      prev.map((item) => {
        if (item.id === c.id && item.translation) {
          return {
            ...item,
            translation: {
              ...item.translation,
              badge: newCategory,
            },
          };
        }
        return item;
      })
    );

    const { error } = await updateAdminHero(c.id, {}, { badge: newCategory });
    setUpdatingCategoryId(null);

    if (error) {
      toast.error("Greška pri promeni kategorije: " + error.message);
      fetchCampaigns();
    } else {
      toast.success(`Kategorija ažurirana: ${newCategory}`, {
        description: `Kampanja "${c.translation?.title || c.id}" je premeštena u kategoriju "${newCategory}".`,
      });
    }
  };

  // Filter and sort campaigns
  const filteredAndSortedCampaigns = useMemo(() => {
    let result = [...campaigns];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((c) => getHeroCategory(c) === selectedCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((c) => {
        const title = (c.translation?.title || "").toLowerCase();
        const subtitle = (c.translation?.subtitle || "").toLowerCase();
        const cat = getHeroCategory(c).toLowerCase();
        return title.includes(q) || subtitle.includes(q) || cat.includes(q);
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
  }, [campaigns, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Hero Kampanje</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {campaigns.length} {campaigns.length === 1 ? "kampanja" : "kampanja"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte centralnim banerom naslovne strane, kampanjama i promocijama.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {nextEvent && (
            <Button
              variant="outline"
              onClick={() => handleSyncFromCalendar(true, false)}
              disabled={syncingCalendar}
              className="gap-2 shadow-sm border-emerald-500/30 hover:bg-emerald-500/10"
              title={`Sinhronizuj sledeću manifestaciju: ${nextEvent.title}`}
            >
              {syncingCalendar ? (
                <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
              ) : (
                <CalendarSync className="h-4 w-4 text-emerald-600" />
              )}
              Sinhronizuj iz kalendara
            </Button>
          )}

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
                Nova Kampanja
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kreiranje nove hero kampanje</DialogTitle>
                <DialogDescription>
                  Unesite interni naziv i kategoriju za novi naslovni baner.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateNew} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="campaignTitle">Interni Naziv / Naslov (Srpski)</Label>
                  <Input 
                    id="campaignTitle" 
                    value={newCampaignTitle} 
                    onChange={(e) => setNewCampaignTitle(e.target.value)} 
                    placeholder="npr. Prolećni sajam 2026"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="campaignCategory">Kategorija / Oznaka</Label>
                  <Select 
                    value={newCampaignCategory} 
                    onValueChange={setNewCampaignCategory}
                  >
                    <SelectTrigger id="campaignCategory">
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
            Kategorije i Sezone Kampanja
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Sve kampanje (${campaigns.length})` 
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
            <ImageIcon className="h-3.5 w-3.5" />
            Sve kampanje
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {campaigns.length}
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
            placeholder="Pretraži po nazivu, podnaslovu..." 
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

      {/* Hero Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[200px]">Aktivno na sajtu</TableHead>
              <TableHead className="w-[280px]">Naslov Kampanje</TableHead>
              <TableHead>Kategorija / Oznaka</TableHead>
              <TableHead>Podnaslov</TableHead>
              <TableHead>Datum kreiranja</TableHead>
              <TableHead className="text-right w-[110px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-spin text-muted-foreground" />
                    Učitavanje kampanja...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredAndSortedCampaigns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih kampanja</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema kreiranih kampanja.`
                        : "Nema kreiranih hero kampanja."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve kampanje
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedCampaigns.map((c) => {
                const currentCategory = getHeroCategory(c);

                return (
                  <TableRow key={c.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Active Status Clickable Button */}
                    <TableCell>
                      {c.is_active ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 border border-emerald-500/30">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Aktivno na sajtu
                        </span>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-muted-foreground hover:text-foreground h-7 rounded-full text-xs gap-1.5 hover:border-accent hover:bg-accent/10 transition-all"
                          onClick={() => handleSetActive(c.id)}
                        >
                          <Circle className="h-3.5 w-3.5 opacity-60" />
                          Aktiviraj na sajtu
                        </Button>
                      )}
                    </TableCell>

                    {/* Title + real thumbnail preview */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded-lg bg-surface border overflow-hidden flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          {c.image_id ? (
                            <img
                              src={getOptimizedMediaUrl(c.image_id, { width: 120, height: 80 })}
                              alt={c.translation?.title || "Hero"}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                const fallback = getFullMediaUrl(c.image_id);
                                if (fallback && e.currentTarget.src !== fallback) {
                                  e.currentTarget.src = fallback;
                                }
                              }}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex items-center gap-2 flex-wrap">
                          <Link 
                            to="/admin/hero/$id" 
                            params={{ id: c.id }}
                            className="font-medium hover:text-accent hover:underline transition-colors truncate block"
                          >
                            {c.translation?.title || "Bez naslova"}
                          </Link>
                          {c.auto_from_calendar && (
                            <Badge variant="outline" className="text-[10px] border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              Auto-Kalendar
                            </Badge>
                          )}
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
                            disabled={updatingCategoryId === c.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Folder className="h-3 w-3 text-amber-500 shrink-0" />
                            <span className="truncate max-w-[130px]">{currentCategory}</span>
                            <ChevronDown className="h-3 w-3 opacity-50 shrink-0 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" /> Promeni kategoriju:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {allCategories.map((cat) => (
                            <DropdownMenuItem
                              key={cat}
                              onClick={() => handleCategoryChange(c, cat)}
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

                    {/* Subtitle */}
                    <TableCell className="text-xs text-muted-foreground max-w-[220px]">
                      <div className="truncate">{c.translation?.subtitle || "-"}</div>
                      {c.translation?.fact_1_value && (
                        <div className="text-[11px] text-muted-foreground/80 truncate mt-0.5 tabular-nums">
                          {c.translation.fact_1_value}
                        </div>
                      )}
                    </TableCell>

                    {/* Creation Date */}
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(c.created_at).toLocaleDateString("sr-RS")}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                          <Link to="/admin/hero/$id" params={{ id: c.id }}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Izmeni</span>
                          </Link>
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:bg-destructive/10 hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Da li ste sigurni?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Ova akcija je nepovratna. Kampanja će biti trajno obrisana iz baze.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Odustani</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(c.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Obriši
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
              Nova Kategorija Hero Kampanja
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju za organizaciju naslovnih banera i promotivnih sezona.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="heroCategoryName">Naziv Kategorije</Label>
              <Input 
                id="heroCategoryName"
                placeholder="npr. Zimska sezona, Jubileji, Partneri..."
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
