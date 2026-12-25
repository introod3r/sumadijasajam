import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { 
  getPromoMaterials, 
  updatePromoMaterialStatus, 
  deletePromoMaterial, 
  ExhibitorPromoMaterial 
} from "@/lib/api/exhibitorPromoMaterials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Sparkles, 
  Search, 
  Clock, 
  CheckCircle2, 
  FolderCheck, 
  Download, 
  ExternalLink, 
  Trash2, 
  Eye, 
  Building2, 
  Image as ImageIcon, 
  FileText, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Globe, 
  Copy,
  ChevronDown,
  FileBox,
  Layers
} from "lucide-react";
import { toast } from "sonner";
import { downloadCsv } from "@/lib/api/inquiries";

export const Route = createFileRoute("/admin/promo-materials")({
  head: () => ({
    meta: [{ title: "Promo & Katalog Materijali — CMS Šumadija sajam" }],
  }),
  component: AdminPromoMaterialsPage,
});

type MaterialStatus = "NEW" | "IN_REVIEW" | "DOWNLOADED" | "PUBLISHED" | "ARCHIVED";

const STATUS_CONFIG: Record<
  MaterialStatus,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  NEW: {
    label: "NOVO",
    badgeClass: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    icon: Sparkles,
  },
  IN_REVIEW: {
    label: "U OBRADI",
    badgeClass: "bg-amber-500/15 text-amber-600 border-amber-500/30",
    icon: Clock,
  },
  DOWNLOADED: {
    label: "PREUZETO",
    badgeClass: "bg-sky-500/15 text-sky-600 border-sky-500/30",
    icon: Download,
  },
  PUBLISHED: {
    label: "OBJAVLJENO NA MREŽAMA",
    badgeClass: "bg-purple-500/15 text-purple-600 border-purple-500/30",
    icon: CheckCircle2,
  },
  ARCHIVED: {
    label: "ARHIVIRANO",
    badgeClass: "bg-slate-500/15 text-slate-600 border-slate-500/30",
    icon: Layers,
  },
};

function AdminPromoMaterialsPage() {
  const [materials, setMaterials] = useState<ExhibitorPromoMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  
  // Details Modal
  const [activeItem, setActiveItem] = useState<ExhibitorPromoMaterial | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    const data = await getPromoMaterials();
    setMaterials(data);
    setIsLoading(false);
  };

  const handleStatusChange = async (item: ExhibitorPromoMaterial, newStatus: MaterialStatus) => {
    // Optimistic UI
    setMaterials((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, status: newStatus } : m))
    );

    const { success, error } = await updatePromoMaterialStatus(item.id, newStatus);
    if (!success) {
      toast.error("Greška pri promeni statusa: " + (error?.message || ""));
      fetchData();
    } else {
      toast.success(`Status promenjen: ${STATUS_CONFIG[newStatus].label}`);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeItem) return;
    setIsSavingNotes(true);
    const { success, error } = await updatePromoMaterialStatus(activeItem.id, activeItem.status, adminNotes);
    setIsSavingNotes(false);
    if (success) {
      toast.success("Interne beleške sačuvane");
      setMaterials((prev) =>
        prev.map((m) => (m.id === activeItem.id ? { ...m, admin_notes: adminNotes } : m))
      );
      setActiveItem((prev) => (prev ? { ...prev, admin_notes: adminNotes } : null));
    } else {
      toast.error("Greška pri čuvanju beleški");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Da li ste sigurni da želite da obrišete materijale za "${name}"?`)) return;

    const { success } = await deletePromoMaterial(id);
    if (success) {
      toast.success("Prijava materijala obrisana");
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      if (activeItem?.id === id) {
        setIsDetailsOpen(false);
      }
    } else {
      toast.error("Greška pri brisanju");
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} kopirano u clipboard!`);
  };

  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      const matchStatus = selectedStatus === "ALL" || m.status === selectedStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        m.company_name.toLowerCase().includes(q) ||
        (m.contact_person && m.contact_person.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.event_name && m.event_name.toLowerCase().includes(q));
      return matchStatus && matchSearch;
    });
  }, [materials, selectedStatus, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = materials.length;
    const newItems = materials.filter((m) => m.status === "NEW").length;
    const inReview = materials.filter((m) => m.status === "IN_REVIEW").length;
    const published = materials.filter((m) => m.status === "PUBLISHED").length;
    return { total, newItems, inReview, published };
  }, [materials]);

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-display tracking-tight text-foreground">
              Promo & Katalog Materijali
            </h1>
            <Badge variant="secondary" className="bg-accent/15 text-accent border-accent/20">
              MinIO S3
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Pregled i preuzimanje logotipa, slika za društvene mreže i materijala za sajamski katalog.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={materials.length === 0}
            onClick={() =>
              downloadCsv(
                `promo-materijali-${new Date().toISOString().slice(0, 10)}.csv`,
                ["ID", "Datum", "Kompanija", "Manifestacija", "Kontakt", "Email", "Telefon", "Folder", "Status", "Napomene"],
                materials.map((m) => [
                  m.id,
                  new Date(m.created_at).toLocaleDateString("sr-RS"),
                  m.company_name,
                  m.event_name || "",
                  m.contact_person,
                  m.email,
                  m.phone,
                  m.minio_folder,
                  m.status,
                  m.admin_notes,
                ])
              )
            }
          >
            <Download className="h-4 w-4" />
            Izvezi CSV
          </Button>
          <Button onClick={fetchData} variant="outline" size="sm" className="gap-1.5">
            <Clock className="h-4 w-4" />
            Osveži podatke
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4 shadow-xs space-y-1">
          <p className="text-xs text-muted-foreground uppercase font-bold">Ukupno poslato</p>
          <p className="text-2xl font-extrabold text-foreground">{stats.total}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-xs space-y-1 border-emerald-500/30 bg-emerald-500/5">
          <p className="text-xs text-emerald-600 dark:text-emerald-400 uppercase font-bold">Nove pošiljke</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{stats.newItems}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-xs space-y-1">
          <p className="text-xs text-amber-600 dark:text-amber-400 uppercase font-bold">U obradi</p>
          <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{stats.inReview}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-xs space-y-1">
          <p className="text-xs text-purple-600 dark:text-purple-400 uppercase font-bold">Objavljeno na mrežama</p>
          <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">{stats.published}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Pretraži po kompaniji, osobi, sajmu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap w-full sm:w-auto">
          {["ALL", "NEW", "IN_REVIEW", "DOWNLOADED", "PUBLISHED", "ARCHIVED"].map((st) => {
            const isSelected = selectedStatus === st;
            const label = st === "ALL" ? "Sve pošiljke" : STATUS_CONFIG[st as MaterialStatus]?.label;
            return (
              <Button
                key={st}
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => setSelectedStatus(st)}
                className="h-8 text-xs rounded-lg"
              >
                {label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-xs overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[240px]">Kompanija / Izlagač</TableHead>
              <TableHead>Manifestacija</TableHead>
              <TableHead>Kontakt podaci</TableHead>
              <TableHead>MinIO Folder & Fajlovi</TableHead>
              <TableHead>Datum</TableHead>
              <TableHead className="min-w-[170px]">Status</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-spin" />
                    Učitavanje materijala sa servera...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredMaterials.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                  Nema pronađenih materijala.
                </TableCell>
              </TableRow>
            ) : (
              filteredMaterials.map((item) => {
                const currentStatus = (item.status || "NEW") as MaterialStatus;
                const statusConf = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.NEW;
                const StatusIcon = statusConf.icon;
                const filesTotal = (item.logo_file ? 1 : 0) + (item.social_media_files?.length || 0) + (item.catalog_files?.length || 0);

                return (
                  <TableRow key={item.id} className="group hover:bg-muted/50 transition-colors">
                    {/* Kompanija */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-lg bg-surface border flex items-center justify-center text-muted-foreground shrink-0">
                          {item.logo_file?.url ? (
                            <img src={item.logo_file.url} alt="logo" className="h-7 w-7 object-contain rounded" />
                          ) : (
                            <Building2 className="h-4 w-4 text-accent" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-foreground truncate">{item.company_name}</p>
                          {item.pib && (
                            <p className="text-[11px] text-muted-foreground font-mono">PIB: {item.pib}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* Manifestacija */}
                    <TableCell className="text-sm">
                      <Badge variant="outline" className="text-xs font-medium">
                        {item.event_name || "Opšti materijali"}
                      </Badge>
                    </TableCell>

                    {/* Kontakt */}
                    <TableCell className="text-xs">
                      <p className="font-semibold text-foreground">{item.contact_person}</p>
                      <p className="text-muted-foreground font-mono">{item.email}</p>
                      <p className="text-muted-foreground font-mono">{item.phone}</p>
                    </TableCell>

                    {/* MinIO Folder */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                          <FolderCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate max-w-[160px] font-bold text-foreground" title={item.minio_folder}>
                            {item.minio_folder}
                          </span>
                        </div>
                        <Badge variant="secondary" className="text-[10px]">
                          {filesTotal} fajla
                        </Badge>
                      </div>
                    </TableCell>

                    {/* Datum */}
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString("sr-RS")}
                    </TableCell>

                    {/* Status Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${statusConf.badgeClass}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusConf.label}</span>
                            <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Promeni status materijala:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {(Object.keys(STATUS_CONFIG) as MaterialStatus[]).map((st) => {
                            const conf = STATUS_CONFIG[st];
                            const Icon = conf.icon;
                            return (
                              <DropdownMenuItem
                                key={st}
                                onClick={() => handleStatusChange(item, st)}
                                className="flex items-center gap-2 text-xs py-2 cursor-pointer"
                              >
                                <span className={`p-1 rounded-md border ${conf.badgeClass}`}>
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span>{conf.label}</span>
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
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-8 px-2 text-xs gap-1 font-semibold text-accent hover:bg-accent/10"
                        >
                          <Link to={`/izlagaci/dashboard/${item.id}` as any} target="_blank">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Dashboard</span>
                            <ExternalLink className="h-3 w-3 opacity-60" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setActiveItem(item);
                            setAdminNotes(item.admin_notes || "");
                            setIsDetailsOpen(true);
                          }}
                          className="h-8 px-2 text-xs gap-1 font-semibold hover:bg-muted"
                        >
                          <Eye className="h-3.5 w-3.5 text-accent" />
                          <span>Pregled</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item.id, item.company_name)}
                          className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      {/* Details & Files Modal */}
      {activeItem && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-accent" />
                  <DialogTitle className="text-xl font-bold font-display">
                    {activeItem.company_name}
                  </DialogTitle>
                  <Badge variant="outline" className="text-xs">
                    {activeItem.event_name || "Sajam"}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="text-xs gap-1.5 font-semibold rounded-xl"
                >
                  <Link to={`/izlagaci/dashboard/${activeItem.id}` as any} target="_blank">
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    Izlagački Dashboard
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </Link>
                </Button>
              </div>
              <DialogDescription className="text-xs font-mono mt-1">
                MinIO S3 Folder: <strong className="text-foreground">{activeItem.minio_folder}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 pt-2">
              {/* Kontakt podaci & Linkovi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-surface p-4 rounded-xl border text-xs">
                <div className="space-y-1.5">
                  <p><strong className="text-foreground">Kontakt osoba:</strong> {activeItem.contact_person}</p>
                  <p><strong className="text-foreground">E-mail:</strong> <a href={`mailto:${activeItem.email}`} className="text-accent underline">{activeItem.email}</a></p>
                  <p><strong className="text-foreground">Telefon:</strong> <a href={`tel:${activeItem.phone}`} className="text-accent underline">{activeItem.phone}</a></p>
                  {activeItem.pib && <p><strong className="text-foreground">PIB:</strong> {activeItem.pib}</p>}
                </div>
                <div className="space-y-1.5">
                  {activeItem.website && (
                    <p className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                      <a href={activeItem.website} target="_blank" rel="noreferrer" className="text-accent hover:underline truncate">{activeItem.website}</a>
                    </p>
                  )}
                  {activeItem.social_instagram && (
                    <p className="flex items-center gap-1.5 text-rose-500">
                      <Instagram className="h-3.5 w-3.5" />
                      <span>{activeItem.social_instagram}</span>
                    </p>
                  )}
                  {activeItem.social_facebook && (
                    <p className="flex items-center gap-1.5 text-blue-600">
                      <Facebook className="h-3.5 w-3.5" />
                      <span className="truncate">{activeItem.social_facebook}</span>
                    </p>
                  )}
                  {activeItem.social_linkedin && (
                    <p className="flex items-center gap-1.5 text-sky-600">
                      <Linkedin className="h-3.5 w-3.5" />
                      <span className="truncate">{activeItem.social_linkedin}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Opis za objavu / katalog */}
              {activeItem.description && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">
                      Tekst za objave na društvenim mrežama i sajam:
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(activeItem.description || "", "Tekst objave")}
                      className="h-7 text-xs gap-1"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Kopiraj tekst
                    </Button>
                  </div>
                  <div className="rounded-xl border bg-muted/30 p-4 text-sm whitespace-pre-wrap text-foreground/90 leading-relaxed">
                    {activeItem.description}
                  </div>
                </div>
              )}

              {/* Uploadovani Fajlovi */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-foreground flex items-center gap-1.5 border-b pb-2">
                  <FileBox className="h-4 w-4 text-accent" />
                  Priloženi fajlovi na MinIO serveru
                </h4>

                {/* 1. Logo */}
                {activeItem.logo_file && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">Logotip kompanije:</p>
                    <div className="flex items-center justify-between p-3 rounded-lg border bg-background text-xs">
                      <div className="flex items-center gap-3 truncate min-w-0">
                        {activeItem.logo_file.url && (
                          <img src={activeItem.logo_file.url} alt="Logo" className="h-10 w-10 object-contain rounded border bg-white p-1" />
                        )}
                        <div className="truncate">
                          <p className="font-bold truncate text-foreground">{activeItem.logo_file.name}</p>
                          <p className="text-muted-foreground">{(activeItem.logo_file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" asChild className="h-8 gap-1 text-xs shrink-0">
                        <a href={activeItem.logo_file.url} target="_blank" rel="noreferrer" download>
                          <Download className="h-3.5 w-3.5" />
                          Preuzmi
                        </a>
                      </Button>
                    </div>
                  </div>
                )}

                {/* 2. Slike za mreže */}
                {activeItem.social_media_files && activeItem.social_media_files.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Fotografije za objave ({activeItem.social_media_files.length}):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeItem.social_media_files.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg border bg-background text-xs">
                          <div className="flex items-center gap-2 truncate min-w-0">
                            {file.url ? (
                              <img src={file.url} alt="Social" className="h-9 w-9 object-cover rounded border" />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-accent shrink-0" />
                            )}
                            <span className="truncate font-medium">{file.name}</span>
                          </div>
                          <Button variant="ghost" size="icon" asChild className="h-7 w-7 shrink-0">
                            <a href={file.url} target="_blank" rel="noreferrer" download>
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Katalog materijali */}
                {activeItem.catalog_files && activeItem.catalog_files.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Katalog i promo prilozi ({activeItem.catalog_files.length}):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeItem.catalog_files.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg border bg-background text-xs">
                          <div className="flex items-center gap-2 truncate min-w-0">
                            <FileText className="h-5 w-5 text-sky-600 shrink-0" />
                            <span className="truncate font-medium">{file.name}</span>
                          </div>
                          <Button variant="ghost" size="icon" asChild className="h-7 w-7 shrink-0">
                            <a href={file.url} target="_blank" rel="noreferrer" download>
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Interne Beleške */}
              <div className="space-y-2 pt-2 border-t">
                <Label htmlFor="adminNotes" className="text-xs font-bold text-foreground">
                  Interne beleške PR / Marketing tima:
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="adminNotes"
                    placeholder="npr. Objavljeno na Instagramu 15. septembra, uvršteno na stranu 24 kataloga..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="h-10 text-xs"
                  />
                  <Button
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    size="sm"
                    className="h-10 text-xs px-4"
                  >
                    Sačuvaj
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter className="pt-4 border-t">
              <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                Zatvori
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
