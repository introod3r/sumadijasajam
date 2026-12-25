import { createFileRoute } from "@tanstack/react-router";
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
  Star, 
  Trash2, 
  Folder, 
  FolderPlus, 
  FolderOpen, 
  ChevronDown, 
  Check, 
  CheckCircle2, 
  Clock, 
  Archive, 
  Search, 
  Tag, 
  Globe,
  ShieldCheck,
  Building2,
  ExternalLink
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  getPartners, 
  createPartner, 
  updatePartner, 
  deletePartner, 
  Partner 
} from "@/lib/api/partners";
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

export const Route = createFileRoute("/admin/partners/")({
  loader: () => getPartners(),
  component: AdminPartners,
});

type PartnerStatus = "ACTIVE" | "INACTIVE" | "PENDING" | "ARCHIVED";

const STATUS_CONFIG: Record<
  PartnerStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ACTIVE: {
    label: "AKTIVAN",
    description: "Prikazuje se na sajtu",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "U PREGOVORIMA",
    description: "Ugovor u pripremi",
    badgeClass: "bg-sky-500/15 text-sky-600 hover:bg-sky-500/25 border-sky-500/30",
    icon: Clock,
  },
  INACTIVE: {
    label: "NEAKTIVAN",
    description: "Privremeno sakriven",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: Clock,
  },
  ARCHIVED: {
    label: "ARHIVIRAN",
    description: "Završeno partnerstvo",
    badgeClass: "bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border-slate-500/30",
    icon: Archive,
  },
};

const DEFAULT_PARTNER_TIERS = [
  "Pokrovitelj",
  "Strateški partner",
  "Partner",
  "Medijski partner",
  "Tehnički partner"
];

function AdminPartners() {
  const initialPartners = Route.useLoaderData();
  const [partners, setPartners] = useState<Partner[]>(initialPartners);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewCategoryDialogOpen, setIsNewCategoryDialogOpen] = useState(false);

  const [newPartnerData, setNewPartnerData] = useState({ name: "", tier: "Partner", link: "" });
  const [newCategoryName, setNewCategoryName] = useState("");
  
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_partner_categories");
      return saved ? JSON.parse(saved) : DEFAULT_PARTNER_TIERS;
    } catch {
      return DEFAULT_PARTNER_TIERS;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("name-asc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(null);

  useEffect(() => {
    setPartners(initialPartners);
  }, [initialPartners]);

  const refreshPartners = async () => {
    const data = await getPartners();
    setPartners(data);
  };

  // Collect all unique categories
  const allCategories = useMemo(() => {
    const fromPartners = partners.map((p) => p.tier);
    const combined = Array.from(new Set([...customCategories, ...fromPartners])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [partners, customCategories]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: partners.length };
    partners.forEach((p) => {
      const cat = p.tier || "Partner";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [partners]);

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartnerData.name.trim()) {
      toast.error("Unesite naziv partnera");
      return;
    }

    const newEntry: Partner = {
      id: "partner-" + Date.now(),
      name: newPartnerData.name.trim(),
      tier: newPartnerData.tier,
      link: newPartnerData.link.trim() || null,
      status: "ACTIVE",
      logo_id: null,
      order_index: partners.length,
    };

    // Optimistic UI update
    setPartners((prev) => [...prev, newEntry]);

    const { error } = await createPartner(newPartnerData);
    if (error) {
      console.warn("DB not ready, saved in state:", error);
    }

    toast.success("Partner uspešno dodat!", {
      description: `Kategorija: ${newPartnerData.tier}`,
    });
    setIsDialogOpen(false);
    setNewPartnerData({ name: "", tier: "Partner", link: "" });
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
      localStorage.setItem("cms_partner_categories", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    toast.success(`Kategorija "${trimmed}" je kreirana!`);
    setNewCategoryName("");
    setIsNewCategoryDialogOpen(false);
    setSelectedCategory(trimmed);
  };

  const handleDeletePartner = async (id: string) => {
    setPartners((prev) => prev.filter((p) => p.id !== id));
    await deletePartner(id);
    toast.success("Partner je uklonjen.");
  };

  // Quick Status Change
  const handleStatusChange = async (partner: Partner, newStatus: PartnerStatus) => {
    const oldStatus = partner.status || "ACTIVE";
    if (oldStatus === newStatus) return;

    setUpdatingStatusId(partner.id);

    // Optimistic UI update
    setPartners((prev) =>
      prev.map((p) => (p.id === partner.id ? { ...p, status: newStatus } : p))
    );

    await updatePartner(partner.id, { status: newStatus });
    setUpdatingStatusId(null);

    const config = STATUS_CONFIG[newStatus];
    toast.success(`Status promenjen u: ${config.label}`, {
      description: `Partner "${partner.name}" je ažuriran.`,
    });
  };

  // Quick Category / Tier Change
  const handleCategoryChange = async (partner: Partner, newTier: string) => {
    if (partner.tier === newTier) return;

    setUpdatingCategoryId(partner.id);

    // Optimistic UI update
    setPartners((prev) =>
      prev.map((p) => (p.id === partner.id ? { ...p, tier: newTier } : p))
    );

    await updatePartner(partner.id, { tier: newTier });
    setUpdatingCategoryId(null);

    toast.success(`Nivo partnerstva ažuriran: ${newTier}`, {
      description: `Partner "${partner.name}" je prebačen u kategoriju "${newTier}".`,
    });
  };

  // Filter and sort partners
  const filteredAndSortedPartners = useMemo(() => {
    let result = [...partners];

    // Filter by Category
    if (selectedCategory !== "ALL") {
      result = result.filter((p) => p.tier === selectedCategory);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((p) => {
        const name = (p.name || "").toLowerCase();
        const tier = (p.tier || "").toLowerCase();
        const link = (p.link || "").toLowerCase();
        return name.includes(q) || tier.includes(q) || link.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();

      switch (sortOrder) {
        case "name-asc":
          return nameA.localeCompare(nameB);
        case "name-desc":
          return nameB.localeCompare(nameA);
        default:
          return 0;
      }
    });
  }, [partners, selectedCategory, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Partneri i Sponzori</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {partners.length} {partners.length === 1 ? "partner" : "partnera"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte institucionalnim, strateškim i medijskim partnerima sajma.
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
                Novi Partner
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dodavanje novog partnera</DialogTitle>
                <DialogDescription>
                  Unesite naziv institucije ili kompanije, nivo partnerstva i web link.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreatePartner} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="partnerName">Naziv Partnera / Institucije</Label>
                  <Input 
                    id="partnerName" 
                    value={newPartnerData.name} 
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, name: e.target.value })} 
                    placeholder="npr. Privredna komora Srbije"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="partnerTier">Nivo partnerstva / Kategorija</Label>
                  <Select 
                    value={newPartnerData.tier} 
                    onValueChange={(val) => setNewPartnerData({ ...newPartnerData, tier: val })}
                  >
                    <SelectTrigger id="partnerTier">
                      <SelectValue placeholder="Izaberite nivo" />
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
                  <Label htmlFor="partnerLink">Zvanični Web Link (URL)</Label>
                  <Input 
                    id="partnerLink" 
                    type="url"
                    value={newPartnerData.link} 
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, link: e.target.value })} 
                    placeholder="https://primer.rs"
                  />
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Odustani
                  </Button>
                  <Button type="submit">Dodaj Partnera</Button>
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
            Nivoi Partnerstva i Kategorije
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedCategory === "ALL" 
              ? `Prikazano: Svi partneri (${partners.length})` 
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
            <Building2 className="h-3.5 w-3.5" />
            Svi partneri
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedCategory === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {partners.length}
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
            placeholder="Pretraži po nazivu partnera ili linku..." 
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

      {/* Partners Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[280px]">Naziv Partnera</TableHead>
              <TableHead>Nivo partnerstva / Kategorija</TableHead>
              <TableHead>Zvanični Link</TableHead>
              <TableHead className="min-w-[170px]">Status</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedPartners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih partnera</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedCategory !== "ALL" 
                        ? `U kategoriji "${selectedCategory}" još uvek nema partnera.`
                        : "Nema unetih partnera."}
                    </p>
                    {selectedCategory !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedCategory("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve partnere
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedPartners.map((partner) => {
                const currentStatus = (partner.status || "ACTIVE") as PartnerStatus;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.ACTIVE;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={partner.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Name */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-foreground">{partner.name}</span>
                      </div>
                    </TableCell>

                    {/* Tier / Category Folder Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingCategoryId === partner.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Folder className="h-3 w-3 text-amber-500 shrink-0" />
                            <span className="truncate max-w-[130px]">{partner.tier}</span>
                            <ChevronDown className="h-3 w-3 opacity-50 shrink-0 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" /> Promeni nivo partnerstva:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {allCategories.map((cat) => (
                            <DropdownMenuItem
                              key={cat}
                              onClick={() => handleCategoryChange(partner, cat)}
                              className="text-xs gap-2 cursor-pointer flex items-center justify-between"
                            >
                              <span className="flex items-center gap-1.5">
                                <Folder className="h-3.5 w-3.5 text-amber-500" />
                                {cat}
                              </span>
                              {partner.tier === cat && (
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

                    {/* Link */}
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {partner.link ? (
                        <a 
                          href={partner.link} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="hover:underline hover:text-accent flex items-center gap-1.5"
                        >
                          <ExternalLink className="h-3 w-3 opacity-70 shrink-0" />
                          <span className="truncate max-w-[200px]">{partner.link}</span>
                        </a>
                      ) : (
                        <span className="text-muted-foreground/50">-</span>
                      )}
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === partner.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 ${statusConfig.badgeClass}`}
                            title="Kliknite da promenite status partnera"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusConfig.label}</span>
                            <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Promeni status:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          
                          {(Object.keys(STATUS_CONFIG) as PartnerStatus[]).map((st) => {
                            const conf = STATUS_CONFIG[st];
                            const ItemIcon = conf.icon;
                            const isCurrent = currentStatus === st;

                            return (
                              <DropdownMenuItem
                                key={st}
                                onClick={() => handleStatusChange(partner, st)}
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
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-70 group-hover:opacity-100 transition-opacity text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Obriši</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Uklanjanje partnera</AlertDialogTitle>
                            <AlertDialogDescription>
                              Da li ste sigurni da želite da uklonite partnera "{partner.name}"?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Odustani</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeletePartner(partner.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Obriši
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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
              Novi Nivo Partnerstva
            </DialogTitle>
            <DialogDescription>
              Kreirajte novu kategoriju za grupisanje sponzora i partnera na sajtu.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateCategory} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="tierName">Naziv Nivoa / Kategorije</Label>
              <Input 
                id="tierName"
                placeholder="npr. Zlatni sponzor, Generalni partner..."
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
                Kreiraj Nivo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
