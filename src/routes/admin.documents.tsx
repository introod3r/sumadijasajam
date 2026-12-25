import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  Trash2, 
  Edit, 
  Upload, 
  ExternalLink, 
  Eye, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  FileCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  getPublicDocuments, 
  createPublicDocument, 
  updatePublicDocument, 
  deletePublicDocument, 
  PublicDocument, 
  DOCUMENT_CATEGORIES 
} from "@/lib/api/publicDocuments";
import { uploadMedia } from "@/lib/api/storage";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/documents")({
  component: AdminDocumentsPage,
});

const CATEGORIES = DOCUMENT_CATEGORIES.filter((c) => c !== "Sve kategorije");

function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<PublicDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");

  // Modal states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<PublicDocument | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Form states
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState<string>("Javne nabavke");
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formDescription, setFormDescription] = useState("");
  const [formFileUrl, setFormFileUrl] = useState("");
  const [formFileSize, setFormFileSize] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);

  const fetchDocs = async () => {
    setLoading(true);
    const data = await getPublicDocuments({ onlyActive: false });
    setDocuments(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const openCreateDialog = () => {
    setEditingDoc(null);
    setFormTitle("");
    setFormCategory("Javne nabavke");
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormDescription("");
    setFormFileUrl("");
    setFormFileSize("");
    setFormIsActive(true);
    setIsDialogOpen(true);
  };

  const openEditDialog = (doc: PublicDocument) => {
    setEditingDoc(doc);
    setFormTitle(doc.title);
    setFormCategory(doc.category);
    setFormDate(doc.publication_date);
    setFormDescription(doc.description || "");
    setFormFileUrl(doc.file_url);
    setFormFileSize(doc.file_size || "");
    setFormIsActive(doc.is_active);
    setIsDialogOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    toast.info("Uploadujem dokument na MinIO server...");

    try {
      const { data, error } = await uploadMedia(file, "javna-dokumentacija");
      if (error || !data) {
        throw new Error(error?.message || "Neuspešan upload");
      }

      setFormFileUrl(data.url);
      // Auto-calculate readable file size
      const sizeKb = Math.round(file.size / 1024);
      const readableSize = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
      setFormFileSize(readableSize);

      toast.success("Dokument je uspešno uskladišten na MinIO server!", {
        description: file.name,
      });
    } catch (err: any) {
      console.error(err);
      toast.error("Greška pri uploadu: " + (err.message || "Pokušajte ponovo"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error("Unesite naslov dokumenta");
      return;
    }
    if (!formFileUrl.trim()) {
      toast.error("Priložite ili unesite link ka fajlu (PDF)");
      return;
    }

    setIsSaving(true);
    try {
      if (editingDoc) {
        const { error } = await updatePublicDocument(editingDoc.id, {
          title: formTitle.trim(),
          category: formCategory,
          publication_date: formDate,
          description: formDescription.trim(),
          file_url: formFileUrl.trim(),
          file_size: formFileSize.trim(),
          is_active: formIsActive,
        });

        if (error) throw error;
        toast.success("Dokument je uspešno ažuriran.");
      } else {
        const { error } = await createPublicDocument({
          title: formTitle.trim(),
          category: formCategory,
          publication_date: formDate,
          description: formDescription.trim(),
          file_url: formFileUrl.trim(),
          file_size: formFileSize.trim(),
          is_active: formIsActive,
        });

        if (error) throw error;
        toast.success("Novi javni dokument je uspešno objavljen!");
      }

      setIsDialogOpen(false);
      fetchDocs();
    } catch (err: any) {
      console.error(err);
      toast.error("Greška pri čuvanju dokumenta: " + (err.message || "Proverite unos"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Da li ste sigurni da želite da obrišete dokument:\n"${title}"?`)) {
      return;
    }

    const { error } = await deletePublicDocument(id);
    if (error) {
      toast.error("Greška pri brisanju: " + error.message);
    } else {
      toast.success("Dokument je obrisan.");
      fetchDocs();
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCat === "all" || doc.category === selectedCat;
    const matchesSearch =
      search.trim() === "" ||
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      (doc.description && doc.description.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-24">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-display font-semibold tracking-tight">
              Javna Dokumentacija i Nabavke
            </h1>
            <Badge variant="outline" className="text-xs">
              {documents.length} dokumenata
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Upravljanje oglasima o javnim nabavkama, konkursnim dokumentacijama, licitacijama i pravnim aktima.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild className="gap-2">
            <a href="/javna-dokumentacija" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 text-accent" />
              <span>Javni registar (Sajt)</span>
            </a>
          </Button>

          <Button onClick={openCreateDialog} size="sm" className="gap-2 shadow-sm font-bold">
            <Plus className="h-4 w-4" />
            <span>Novi Dokument</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pretraži dokumente po nazivu ili broju..."
            className="pl-10 h-10 bg-background"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCat === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCat("all")}
            className="text-xs"
          >
            Sve ({documents.length})
          </Button>
          {CATEGORIES.map((cat) => {
            const count = documents.filter((d) => d.category === cat).length;
            return (
              <Button
                key={cat}
                variant={selectedCat === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCat(cat)}
                className="text-xs"
              >
                {cat} ({count})
              </Button>
            );
          })}
        </div>
      </div>

      {/* Documents Table */}
      <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface/50">
              <TableHead className="w-[45%]">Naziv i opis akta</TableHead>
              <TableHead>Kategorija</TableHead>
              <TableHead>Datum objave</TableHead>
              <TableHead>Fajl / Veličina</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-40 text-center text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                    <span>Učitavam dokumentaciju...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredDocs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-40 text-center text-muted-foreground">
                  Nema pronađenih dokumenata. Kliknite na „Novi Dokument” da dodate prvi oglas.
                </TableCell>
              </TableRow>
            ) : (
              filteredDocs.map((doc) => (
                <TableRow key={doc.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-bold text-foreground leading-snug">{doc.title}</p>
                      {doc.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {doc.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs font-medium">
                      {doc.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                    {doc.publication_date}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-accent font-semibold hover:underline"
                        title={doc.file_url}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>PDF</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                      {doc.file_size && (
                        <span className="text-[10px] text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded">
                          {doc.file_size}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {doc.is_active ? (
                      <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30 text-[11px] gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Objavljeno
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 border-amber-500/30 text-[11px] gap-1">
                        <XCircle className="h-3 w-3" />
                        Skriveno
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(doc)}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        title="Izmeni dokument"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(doc.id, doc.title)}
                        className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                        title="Obriši dokument"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editingDoc ? "Izmena javnog dokumenta" : "Novi javni dokument / nabavka"}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Unesite podatke i priložite PDF fajl. Fajl će automatski biti uskladišten na MinIO serveru sajma.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="docTitle">Naslov akta / nabavke <span className="text-rose-500">*</span></Label>
                <Input
                  id="docTitle"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="npr. Oglas o javnoj nabavci: Podne obloge 39531400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="docCategory">Kategorija</Label>
                  <Select value={formCategory} onValueChange={setFormCategory}>
                    <SelectTrigger id="docCategory">
                      <SelectValue placeholder="Izaberite kategoriju" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="docDate">Datum objave</Label>
                  <Input
                    id="docDate"
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="docDesc">Opis / Delovodni broj / Napomena</Label>
                <Textarea
                  id="docDesc"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Kratko pojašnjenje predmeta javne nabavke ili rok za dostavljanje ponuda..."
                  rows={2}
                />
              </div>

              {/* MinIO File Upload Box */}
              <div className="space-y-2 rounded-xl border border-dashed p-4 bg-surface/50">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <FileCheck className="h-4 w-4 text-accent" />
                    Prilog dokumenta (PDF / DOC)
                  </Label>
                  {isUploading && (
                    <div className="flex items-center gap-1 text-xs text-accent">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Skladištim na MinIO...</span>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="cursor-pointer file:cursor-pointer text-xs"
                  />
                </div>

                <div className="mt-3 space-y-1.5">
                  <Label htmlFor="fileUrl" className="text-[11px] text-muted-foreground">
                    Ili direktan URL fajla na MinIO serveru:
                  </Label>
                  <Input
                    id="fileUrl"
                    value={formFileUrl}
                    onChange={(e) => setFormFileUrl(e.target.value)}
                    placeholder="https://s3.sumadijasajam.rs/wp-media/..."
                    className="text-xs font-mono h-8"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <Label htmlFor="fileSize" className="text-[11px] text-muted-foreground">
                      Veličina fajla (npr. 350 KB):
                    </Label>
                    <Input
                      id="fileSize"
                      value={formFileSize}
                      onChange={(e) => setFormFileSize(e.target.value)}
                      placeholder="npr. 350 KB"
                      className="text-xs font-mono h-8"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <Label htmlFor="isActive" className="text-xs font-semibold cursor-pointer">
                      Vidljivo na sajtu:
                    </Label>
                    <Switch
                      id="isActive"
                      checked={formIsActive}
                      onCheckedChange={setFormIsActive}
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSaving}
              >
                Odustani
              </Button>
              <Button type="submit" disabled={isSaving || isUploading} className="gap-2">
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Čuvanje...</span>
                  </>
                ) : (
                  <span>{editingDoc ? "Sačuvaj izmene" : "Objavi dokument"}</span>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
