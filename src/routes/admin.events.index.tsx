import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { 
  getEvents, 
  createEvent, 
  duplicateEvent,
  updateEventStatus, 
  updateEventCategory 
} from "@/lib/api/events";
import { getCmsCategories, addCmsCategory } from "@/lib/api/cmsCategories";
import { FairEvent } from "@/data/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Edit2, 
  Globe, 
  CalendarDays, 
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
  MapPin,
  Copy
} from "lucide-react";
import { CATEGORY_LABELS, longDate } from "@/lib/format";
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

export const Route = createFileRoute("/admin/events/")({
  loader: () => getEvents("sr-Latn", true),
  component: AdminEventsPage,
});

type PublishStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

const STATUS_CONFIG: Record<
  PublishStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PUBLISHED: {
    label: "OBJAVLJENO",
    description: "Javno vidljivo na sajtu i u kalendaru",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  DRAFT: {
    label: "NACRT",
    description: "Radna verzija u pripremi",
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
    description: "Završeno ili arhivirano",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_EVENT_CATEGORIES = [
  "Sajmovi",
  "Kongresi i seminari",
  "Izložbe",
  "Konferencije",
  "Koncerti i zabava",
  "Specijalni događaji"
];

function getEventCategoryLabel(event: FairEvent): string {
  // Check if custom category exists in seo_metadata
  const metaCategory = (event.seo as any)?.category;
  if (metaCategory && metaCategory.trim() !== "") {
    return metaCategory.trim();
  }
  if (event.category && CATEGORY_LABELS[event.category]) {
    return CATEGORY_LABELS[event.category];
  }
  return "Sajmovi";
}

function AdminEventsPage() {
  const initialEvents = Route.useLoaderData();
  const router = useRouter();

  const [events, setEvents] = useState<FairEvent[]>(initialEvents);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);

  const [newEventData, setNewEventData] = useState({ title: "", slug: "", category: "Sajmovi" });
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_event_categories");
      return saved ? JSON.parse(saved) : DEFAULT_EVENT_CATEGORIES;
    } catch {
      return DEFAULT_EVENT_CATEGORIES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("date-desc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);

  // Sync if loader data changes
  useEffect(() => {
    setEvents(initialEvents);
    getCmsCategories("event", DEFAULT_EVENT_CATEGORIES).then(setCustomCategories);
  }, [initialEvents]);

  const handleDuplicateEvent = async (event: FairEvent) => {
    const { data, error } = await duplicateEvent(event.id);
    if (error) {
      toast.error("Greška pri dupliciranju događaja: " + error.message);
      return;
    }
    toast.success("Događaj je dupliciran kao nacrt za sledeću godinu.");
    router.invalidate();
    if (data?.id) {
      router.navigate({ to: "/admin/events/$id", params: { id: data.id } });
    }
  };

  const refreshEvents = async () => {
    const data = await getEvents("sr-Latn", true);
    setEvents(data);
  };

  // Collect all categories from events + custom list
  const allCategories = useMemo(() => {
    const fromEvents = events.map((e) => getEventCategoryLabel(e));
    const combined = Array.from(new Set([...customCategories, ...fromEvents])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [events, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: events.length };
    events.forEach((e) => {
      const cat = getEventCategoryLabel(e);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [events]);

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
    setNewEventData((prev) => ({ ...prev, title, slug }));
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventData.title || !newEventData.slug) {
      toast.error("Unesite naslov i slug");
      return;
    }
    
    const { data, error } = await createEvent(
      newEventData.slug, 
      newEventData.title,
      newEventData.category
    );

    if (error) {
      toast.error("Greška pri kreiranju događaja: " + error.message);
    } else {
      toast.success("Događaj uspešno kreiran!", {
        description: `Kategorija: ${newEventData.category}`,
      });
      setIsDialogOpen(false);
      setNewEventData({ title: "", slug: "", category: "Sajmovi" });
      router.navigate({ to: "/admin/events/$id", params: { id: data.id } });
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
    addCmsCategory("event", trimmed, updated.length);
    toast.success(`Kategorija događaja "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  // Quick Status Change handler
  const handleStatusChange = async (event: FairEvent, newStatus: PublishStatus) => {
    const oldStatus = event._translationStatus || "DRAFT";
    if (oldStatus === newStatus) return;

    setUpdatingStatusId(event.id);

    // Optimistic UI update
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id === event.id) {
          return {
            ...e,
            _translationStatus: newStatus,
          };
        }
        return e;
      })
    );

    const { error } = await updateEventStatus(event.id, newStatus);
    setUpdatingStatusId(null);

    if (error) {
      toast.error("Greška pri promeni statusa: " + error.message);
      refreshEvents();
    } else {
      const config = STATUS_CONFIG[newStatus];
      toast.success(`Status promenjen u: ${config.label}`, {
        description: `Događaj "${event.title || event.slug}" je ažuriran.`,
      });
    }
  };

  // Quick Category Change handler
  const handleCategoryChange = async (event: FairEvent, newCategory: string) => {
    const currentCat = getEventCategoryLabel(event);
    if (currentCat === newCategory) return;

    setUpdatingCategoryId(event.id);

    // Optimistic UI update
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id === event.id) {
          return {
            ...e,
            seo: {
              ...(e.seo || {}),
              category: newCategory,
            },
          };
        }
        return e;
      })
    );

    const { error } = await updateEventCategory(event.id, newCategory);
    setUpdatingCategoryId(null);

    if (error) {
      toast.error("Greška pri promeni kategorije: " + error.message);
      refreshEvents();
    } else {
      toast.success(`Kategorija ažurirana: ${newCategory}`, {
        description: `Događaj "${event.title || event.slug}" je premešten u kategoriju "${newCategory}".`,
      });
    }
  };

  // Filter and sort events
  const filteredAndSortedEvents = useMemo(() => {
    let result = [...events];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((e) => getEventCategoryLabel(e) === selectedCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((e) => {
        const title = (e.title || "").toLowerCase();
        const slug = (e.slug || "").toLowerCase();
        const cat = getEventCategoryLabel(e).toLowerCase();
        const hall = (e.hall || "").toLowerCase();
        return title.includes(q) || slug.includes(q) || cat.includes(q) || hall.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const dateA = new Date(a.startDate || 0).getTime();
      const dateB = new Date(b.startDate || 0).getTime();
      const titleA = (a.title || "").toLowerCase();
      const titleB = (b.title || "").toLowerCase();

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
  }, [events, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Događaji (CMS)</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {events.length} {events.length === 1 ? "manifestacija" : "manifestacija"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte sajamskim manifestacijama, kalendarom i kategorijama događaja.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
                Novi Događaj
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kreiranje novog događaja</DialogTitle>
                <DialogDescription>
                  Unesite naziv manifestacije, URL slug i izaberite kategoriju.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateEvent} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="eventTitle">Naziv Događaja (Srpski)</Label>
                  <Input 
                    id="eventTitle" 
                    value={newEventData.title} 
                    onChange={(e) => handleGenerateSlug(e.target.value)} 
                    placeholder="npr. Sajam automobila 2026"
                    autoFocus
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="eventSlug">URL Slug (Putanja)</Label>
                  <div className="flex items-center">
                    <span className="bg-muted border border-r-0 px-3 py-2 rounded-l-md text-sm text-muted-foreground h-10">
                      /dogadjaji/
                    </span>
                    <Input 
                      id="eventSlug" 
                      className="rounded-l-none"
                      value={newEventData.slug} 
                      onChange={(e) => setNewEventData({ ...newEventData, slug: e.target.value })} 
                      placeholder="sajam-automobila-2026"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="eventCategory">Kategorija / Folder</Label>
                  <Select 
                    value={newEventData.category} 
                    onValueChange={(val) => setNewEventData({ ...newEventData, category: val })}
                  >
                    <SelectTrigger id="eventCategory">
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
                  <Button type="submit">Kreiraj Događaj</Button>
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
            Kategorije i Tipovi Manifestacija
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Svi događaji (${events.length})` 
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
            <CalendarDays className="h-3.5 w-3.5" />
            Svi događaji
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {events.length}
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
            placeholder="Pretraži po nazivu, hali, slug-u..." 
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

      {/* Events Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[280px]">Naziv Događaja</TableHead>
              <TableHead>Kategorija / Folder</TableHead>
              <TableHead>Termin & Lokacija</TableHead>
              <TableHead>Putanja (Slug)</TableHead>
              <TableHead className="min-w-[180px]">Status (Prevod)</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedEvents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih događaja</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema manifestacija.`
                        : "Nema kreiranih događaja u bazi."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve događaje
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedEvents.map((event) => {
                const currentCategory = getEventCategoryLabel(event);
                const currentStatus = (event._translationStatus || "DRAFT") as PublishStatus;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.DRAFT;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={event.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Title */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <CalendarDays className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <Link 
                            to="/admin/events/$id" 
                            params={{ id: event.id }}
                            className="font-medium hover:text-accent hover:underline transition-colors truncate block"
                          >
                            {event.title || "Bez naslova"}
                          </Link>
                          <div className="text-[11px] text-muted-foreground sm:hidden">
                            /{event.slug}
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
                            disabled={updatingCategoryId === event.id}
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
                              onClick={() => handleCategoryChange(event, cat)}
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

                    {/* Dates & Hall */}
                    <TableCell className="text-xs">
                      <div className="font-medium text-foreground">
                        {longDate(event.startDate)} 
                        {event.endDate && event.endDate !== event.startDate ? ` – ${longDate(event.endDate)}` : ""}
                      </div>
                      {event.hall && (
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                          <MapPin className="h-3 w-3 opacity-70" />
                          {event.hall}
                        </div>
                      )}
                    </TableCell>

                    {/* Slug */}
                    <TableCell>
                      <div className="flex items-center text-xs text-muted-foreground font-mono bg-muted/50 w-fit px-2 py-1 rounded border border-border/40">
                        <Globe className="h-3 w-3 mr-1.5 opacity-70" />
                        /{event.slug}
                      </div>
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === event.id}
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
                                onClick={() => handleStatusChange(event, st)}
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
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDuplicateEvent(event)}
                        title="Dupliciraj događaj za sledeću godinu"
                        className="opacity-70 group-hover:opacity-100 transition-opacity hover:bg-surface"
                      >
                        <Copy className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        <span className="sr-only">Dupliciraj</span>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        asChild 
                        className="opacity-70 group-hover:opacity-100 transition-opacity hover:bg-surface"
                      >
                        <Link to="/admin/events/$id" params={{ id: event.id }}>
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

      {/* Modal: Create New Category Dialog */}
      <Dialog open={isNewCategoryDialogOpen} onOpenChange={setIsNewCategoryDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-accent" />
              Nova Kategorija Događaja
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju / folder za organizaciju manifestacija.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="eventCategoryName">Naziv Kategorije</Label>
              <Input 
                id="eventCategoryName"
                placeholder="npr. Poslovni susreti, Festivali, Seminari..."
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
