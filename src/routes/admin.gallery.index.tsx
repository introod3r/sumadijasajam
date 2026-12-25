import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Edit2, 
  Images, 
  Trash2, 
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
  Camera,
  Globe
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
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
import { 
  getGalleryAlbums, 
  createGalleryAlbum, 
  deleteGalleryAlbum, 
  updateGalleryAlbumStatus, 
  updateGalleryAlbumCategory, 
  GalleryAlbum, 
  PublishStatus 
} from "@/lib/api/gallery";

export const Route = createFileRoute("/admin/gallery/")({
  loader: () => getGalleryAlbums(),
  component: AdminGallery,
});

const STATUS_CONFIG: Record<
  PublishStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PUBLISHED: {
    label: "OBJAVLJENO",
    description: "Javno vidljivo u galeriji",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  DRAFT: {
    label: "NACRT",
    description: "U pripremi, sakriveno",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: FileEdit,
  },
  REVIEW: {
    label: "NA PREGLEDU",
    description: "Čeka odabir fotografija",
    badgeClass: "bg-sky-500/15 text-sky-600 hover:bg-sky-500/25 border-sky-500/30",
    icon: Clock,
  },
  APPROVED: {
    label: "ODOBRENO",
    description: "Spremno za objavljivanje",
    badgeClass: "bg-purple-500/15 text-purple-600 hover:bg-purple-500/25 border-purple-500/30",
    icon: ThumbsUp,
  },
  ARCHIVED: {
    label: "ARHIVIRANO",
    description: "Arhiva prošlih sezona",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_GALLERY_CATEGORIES = [
  "Sajmovi",
  "Kongresi",
  "Manifestacije",
  "Svečanosti i dodele",
  "Arhiva"
];

function AdminGallery() {
  const initialAlbums = Route.useLoaderData();
  const router = useRouter();

  const [albums, setAlbums] = useState<GalleryAlbum[]>(initialAlbums);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);

  const [newAlbumData, setNewAlbumData] = useState({ title: "", category: "Sajmovi", date: "2026" });
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_gallery_categories");
      return saved ? JSON.parse(saved) : DEFAULT_GALLERY_CATEGORIES;
    } catch {
      return DEFAULT_GALLERY_CATEGORIES;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("name-asc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);

  useEffect(() => {
    setAlbums(initialAlbums);
  }, [initialAlbums]);

  const refreshAlbums = async () => {
    const data = await getGalleryAlbums();
    setAlbums(data);
  };

  // Collect all unique categories
  const allCategories = useMemo(() => {
    const fromAlbums = albums.map((a) => a.category);
    const combined = Array.from(new Set([...customCategories, ...fromAlbums])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [albums, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: albums.length };
    albums.forEach((a) => {
      const cat = a.category || "Sajmovi";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [albums]);

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlbumData.title.trim()) {
      toast.error("Unesite naziv albuma");
      return;
    }

    const { data, error } = await createGalleryAlbum({
      title: newAlbumData.title.trim(),
      category: newAlbumData.category,
      date: newAlbumData.date.trim() || "2026",
      status: "DRAFT",
      images: [],
    });

    if (error || !data) {
      toast.error("Greška pri kreiranju albuma.");
      return;
    }

    toast.success("Album uspešno kreiran!", {
      description: "Preusmeravanje na uređivanje fotografija...",
    });
    setIsDialogOpen(false);
    setNewAlbumData({ title: "", category: "Sajmovi", date: "2026" });
    
    // Redirect to the editor page
    router.navigate({ to: "/admin/gallery/$id", params: { id: data.id } });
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
      localStorage.setItem("cms_gallery_categories", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    toast.success(`Kategorija galerije "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  const handleDeleteAlbum = async (id: string) => {
    setAlbums((prev) => prev.filter((a) => a.id !== id));
    await deleteGalleryAlbum(id);
    toast.success("Album je obrisan.");
  };

  // Quick Status Change
  const handleStatusChange = async (album: GalleryAlbum, newStatus: PublishStatus) => {
    if (album.status === newStatus) return;

    setUpdatingStatusId(album.id);
    setAlbums((prev) =>
      prev.map((a) => (a.id === album.id ? { ...a, status: newStatus } : a))
    );

    await updateGalleryAlbumStatus(album.id, newStatus);
    setUpdatingStatusId(null);

    const config = STATUS_CONFIG[newStatus];
    toast.success(`Status promenjen u: ${config.label}`, {
      description: `Album "${album.title}" je ažuriran.`,
    });
  };

  // Quick Category Change
  const handleCategoryChange = async (album: GalleryAlbum, newCategory: string) => {
    if (album.category === newCategory) return;

    setUpdatingCategoryId(album.id);
    setAlbums((prev) =>
      prev.map((a) => (a.id === album.id ? { ...a, category: newCategory } : a))
    );

    await updateGalleryAlbumCategory(album.id, newCategory);
    setUpdatingCategoryId(null);

    toast.success(`Kategorija ažurirana: ${newCategory}`, {
      description: `Album "${album.title}" je prebačen u kategoriju "${newCategory}".`,
    });
  };

  // Filter and sort albums
  const filteredAndSortedAlbums = useMemo(() => {
    let result = [...albums];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((a) => a.category === selectedCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((a) => {
        const title = (a.title || "").toLowerCase();
        const cat = (a.category || "").toLowerCase();
        const date = (a.date || "").toLowerCase();
        return title.includes(q) || cat.includes(q) || date.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const titleA = (a.title || "").toLowerCase();
      const titleB = (b.title || "").toLowerCase();

      switch (sortOrder) {
        case "name-asc":
          return titleA.localeCompare(titleB);
        case "name-desc":
          return titleB.localeCompare(titleA);
        default:
          return 0;
      }
    });
  }, [albums, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Galerija (CMS)</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {albums.length} {albums.length === 1 ? "album" : "albuma"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte foto albumima, arhivom slika sa održanih manifestacija i kategorijama.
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
                Novi Album
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Kreiranje novog foto albuma</DialogTitle>
                <DialogDescription>
                  Unesite naziv manifestacije, datum/godinu i izaberite kategoriju.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAlbum} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="albumTitle">Naziv Albuma</Label>
                  <Input 
                    id="albumTitle" 
                    value={newAlbumData.title} 
                    onChange={(e) => setNewAlbumData({ ...newAlbumData, title: e.target.value })} 
                    placeholder="npr. Sajam lova i ribolova 2026"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="albumCategory">Kategorija / Folder</Label>
                  <Select 
                    value={newAlbumData.category} 
                    onValueChange={(val) => setNewAlbumData({ ...newAlbumData, category: val })}
                  >
                    <SelectTrigger id="albumCategory">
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

                <div className="space-y-2">
                  <Label htmlFor="albumDate">Datum ili Sezona</Label>
                  <Input 
                    id="albumDate" 
                    value={newAlbumData.date} 
                    onChange={(e) => setNewAlbumData({ ...newAlbumData, date: e.target.value })} 
                    placeholder="npr. Maj 2026"
                  />
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Odustani
                  </Button>
                  <Button type="submit">Sačuvaj i nastavi na dodavanje slika</Button>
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
            Kategorije i Albumi
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Svi albumi (${albums.length})` 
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
            <Images className="h-3.5 w-3.5" />
            Svi albumi
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {albums.length}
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
            placeholder="Pretraži albume po nazivu..." 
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
              <SelectItem value="name-asc">Naziv (A-Z)</SelectItem>
              <SelectItem value="name-desc">Naziv (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Gallery Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[300px]">Naziv Albuma</TableHead>
              <TableHead>Kategorija / Folder</TableHead>
              <TableHead>Period / Datum</TableHead>
              <TableHead>Broj Fotografija</TableHead>
              <TableHead className="min-w-[180px]">Status (Prevod)</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedAlbums.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih albuma</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema albuma.`
                        : "Nema kreiranih foto albuma."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve albume
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedAlbums.map((album) => {
                const currentStatus = album.status;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.PUBLISHED;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={album.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Title */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <Images className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <Link 
                            to="/admin/gallery/$id" 
                            params={{ id: album.id }}
                            className="font-medium hover:text-accent hover:underline transition-colors truncate block"
                          >
                            {album.title}
                          </Link>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-1 font-mono">
                            <Globe className="h-3 w-3 opacity-60" />
                            /{album.slug}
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
                            disabled={updatingCategoryId === album.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Folder className="h-3 w-3 text-amber-500 shrink-0" />
                            <span className="truncate max-w-[130px]">{album.category}</span>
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
                              onClick={() => handleCategoryChange(album, cat)}
                              className="text-xs gap-2 cursor-pointer flex items-center justify-between"
                            >
                              <span className="flex items-center gap-1.5">
                                <Folder className="h-3.5 w-3.5 text-amber-500" />
                                {cat}
                              </span>
                              {album.category === cat && (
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

                    {/* Date */}
                    <TableCell className="text-xs text-muted-foreground">
                      {album.date}
                    </TableCell>

                    {/* Photo count */}
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-foreground font-mono">
                        <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                        {album.images?.length || 0} slika
                      </div>
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === album.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 ${statusConfig.badgeClass}`}
                            title="Kliknite da promenite status albuma"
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
                                onClick={() => handleStatusChange(album, st)}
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
                      <div className="flex items-center justify-end gap-1">
                        <Button 
                          asChild 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 opacity-70 group-hover:opacity-100 transition-opacity hover:bg-surface"
                        >
                          <Link to="/admin/gallery/$id" params={{ id: album.id }}>
                            <Edit2 className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                            <span className="sr-only">Izmeni</span>
                          </Link>
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 opacity-70 group-hover:opacity-100 transition-opacity text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Obriši</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Brisanje albuma</AlertDialogTitle>
                              <AlertDialogDescription>
                                Da li ste sigurni da želite da obrišete album "{album.title}"?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Odustani</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDeleteAlbum(album.id)}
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
              Nova Kategorija Galerije
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju / folder za organizaciju foto albuma.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="galleryCategoryName">Naziv Kategorije</Label>
              <Input 
                id="galleryCategoryName"
                placeholder="npr. Događaji na otvorenom, Svečanosti..."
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
