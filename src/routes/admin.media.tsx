import { useState, useEffect, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  listMedia,
  uploadMedia,
  deleteMedia,
  deleteMediaMultiple,
  createFolder,
  getOptimizedMediaUrl,
  MediaFile,
  MediaListMeta,
} from "@/lib/api/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Upload,
  Trash2,
  Copy,
  FileText,
  Eye,
  LayoutGrid,
  List,
  CheckSquare,
  Folder as FolderIcon,
  ChevronRight,
  FolderPlus,
  Search,
  Layers,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
} from "@/components/ui/alert-dialog";
export const Route = createFileRoute("/admin/media")({
  component: AdminMediaPage,
});

type SortOption = "date_desc" | "date_asc" | "name_asc" | "name_desc" | "size_desc" | "size_asc";
type ViewMode = "grid" | "list";

const MONTH_PREFIX_RE = /^\d{4}\/(0[1-9]|1[0-2])\/$/;
const YEAR_PREFIX_RE = /^\d{4}\/$/;
const VISIBLE_BATCH_STEP = 40;

const SERBIAN_MONTHS: Record<string, string> = {
  "01": "Januar",
  "02": "Februar",
  "03": "Mart",
  "04": "April",
  "05": "Maj",
  "06": "Jun",
  "07": "Jul",
  "08": "Avgust",
  "09": "Septembar",
  "10": "Oktobar",
  "11": "Novembar",
  "12": "Decembar",
};

function getFolderDisplayLabel(name: string, parentPrefix: string): { title: string; subtitle: string } {
  if (YEAR_PREFIX_RE.test(parentPrefix) && SERBIAN_MONTHS[name]) {
    return { title: `${name} · ${SERBIAN_MONTHS[name]}`, subtitle: "Mesečni folder" };
  }
  if (parentPrefix === "" && /^\d{4}$/.test(name)) {
    return { title: name, subtitle: "Godina" };
  }
  return { title: name, subtitle: "Folder" };
}

function getBreadcrumbLabel(part: string, index: number, parts: string[]): string {
  if (index === 1 && /^\d{4}$/.test(parts[0] || "") && SERBIAN_MONTHS[part]) {
    return `${part} · ${SERBIAN_MONTHS[part]}`;
  }
  return part;
}

function AdminMediaPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [listMeta, setListMeta] = useState<MediaListMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [flattenMonth, setFlattenMonth] = useState(true);
  const [hideWpThumbnails, setHideWpThumbnails] = useState(true);
  const [visibleCount, setVisibleCount] = useState(VISIBLE_BATCH_STEP);
  
  // Navigation & Pagination State
  const [currentFolder, setCurrentFolder] = useState<string>("");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Dialog States
  const [isNewFolderDialogOpen, setIsNewFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [fileToDelete, setFileToDelete] = useState<MediaFile | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const isMonthFolder = MONTH_PREFIX_RE.test(currentFolder);

  const fetchFiles = async (
    folder: string = "",
    cursor?: string,
    append: boolean = false,
    bypassCache: boolean = false
  ) => {
    if (!append) setIsLoading(true);
    else setIsLoadingMore(true);

    const { data, nextCursor: newCursor, meta, error } = await listMedia(folder, cursor, {
      flattenMonth,
      hideWpThumbnails,
      bypassCache,
    });
    
    if (error) {
      toast.error("Greška pri učitavanju medija: " + error.message);
    } else {
      setFiles(prev => append ? [...prev, ...data] : data);
      setNextCursor(newCursor);
      if (!append) {
        setListMeta(meta);
        setSelectedFiles(new Set());
        setVisibleCount(VISIBLE_BATCH_STEP);
      }
    }
    
    if (!append) setIsLoading(false);
    else setIsLoadingMore(false);
  };

  useEffect(() => {
    fetchFiles(currentFolder);
  }, [currentFolder, flattenMonth, hideWpThumbnails]);

  useEffect(() => {
    setVisibleCount(VISIBLE_BATCH_STEP);
  }, [searchQuery, sortBy]);

  const loadMore = () => {
    if (nextCursor) {
      fetchFiles(currentFolder, nextCursor, true);
    }
  };

  const navigateToFolder = (folderId: string) => {
    setSearchQuery("");
    setCurrentFolder(folderId);
  };

  const navigateUp = (index: number) => {
    setSearchQuery("");
    const parts = currentFolder.split('/').filter(Boolean);
    if (index === -1) {
      setCurrentFolder("");
    } else {
      setCurrentFolder(parts.slice(0, index + 1).join('/') + '/');
    }
  };

  const filteredAndSortedFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const visible = q
      ? files.filter(
          (f) => f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q)
        )
      : files;

    const folders = visible.filter((f) => f.isFolder);
    const regularFiles = visible.filter((f) => !f.isFolder);

    const sortFolders = (a: MediaFile, b: MediaFile) => {
      const aNum = /^\d+$/.test(a.name);
      const bNum = /^\d+$/.test(b.name);
      if (sortBy === "date_desc" || sortBy === "name_desc") {
        if (aNum && bNum) return Number(b.name) - Number(a.name);
        if (aNum !== bNum) return aNum ? -1 : 1;
        return b.name.localeCompare(a.name, "sr", { numeric: true });
      }
      if (aNum && bNum) return Number(a.name) - Number(b.name);
      if (aNum !== bNum) return aNum ? -1 : 1;
      return a.name.localeCompare(b.name, "sr", { numeric: true });
    };

    const sortFiles = (a: MediaFile, b: MediaFile) => {
      switch (sortBy) {
        case "date_desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "date_asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "name_asc":
          return a.name.localeCompare(b.name, "sr", { numeric: true });
        case "name_desc":
          return b.name.localeCompare(a.name, "sr", { numeric: true });
        case "size_desc":
          return b.size - a.size;
        case "size_asc":
          return a.size - b.size;
        default:
          return 0;
      }
    };

    return [...folders.sort(sortFolders), ...regularFiles.sort(sortFiles)];
  }, [files, sortBy, searchQuery]);

  const displayedFiles = useMemo(
    () => filteredAndSortedFiles.slice(0, visibleCount),
    [filteredAndSortedFiles, visibleCount]
  );
  const remainingCount = Math.max(0, filteredAndSortedFiles.length - displayedFiles.length);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    
    // Upload into current folder
    const uploadFolder = currentFolder || "events/";
    
    const { error } = await uploadMedia(file, uploadFolder);
    
    if (error) {
      toast.error("Greška pri otpremanju: " + error.message);
    } else {
      toast.success("Fajl je uspešno sačuvan.");
      fetchFiles(currentFolder, undefined, false, true);
    }
    
    setIsUploading(false);
    e.target.value = "";
  };

  const handleDeleteClick = (file: MediaFile) => {
    if (file.isFolder) {
      toast.error("Brisanje celih foldera trenutno nije podržano. Uđite u folder i obrišite fajlove.");
      return;
    }
    setFileToDelete(file);
  };

  const executeDelete = async () => {
    if (!fileToDelete) return;
    
    const { error } = await deleteMedia(fileToDelete.id);
    if (error) {
      toast.error("Greška pri brisanju: " + error.message);
    } else {
      toast.success("Fajl obrisan.");
      setSelectedFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(fileToDelete.id);
        return newSet;
      });
      // Re-fetch current folder to ensure UI matches S3 state exactly
      fetchFiles(currentFolder, undefined, false, true);
    }
    setFileToDelete(null);
  };

  const handleBulkDeleteClick = () => {
    if (selectedFiles.size === 0) return;
    
    // Check if any selected is a folder
    const hasFolder = Array.from(selectedFiles).some(id => files.find(f => f.id === id)?.isFolder);
    if (hasFolder) {
       toast.error("Selektovali ste folder. Brisanje foldera nije podržano, poništite selekciju foldera.");
       return;
    }

    setIsBulkDeleteOpen(true);
  };

  const executeBulkDelete = async () => {
    const keysToDelete = Array.from(selectedFiles);
    const { error } = await deleteMediaMultiple(keysToDelete);
    
    if (error) {
      toast.error("Greška pri grupnom brisanju: " + error.message);
    } else {
      toast.success(`Uspešno obrisano ${selectedFiles.size} fajlova.`);
      setSelectedFiles(new Set());
      fetchFiles(currentFolder, undefined, false, true);
    }
    setIsBulkDeleteOpen(false);
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL je kopiran u clipboard!");
  };

  const toggleSelection = (id: string) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    if (selectedFiles.size === filteredAndSortedFiles.length && filteredAndSortedFiles.length > 0) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(filteredAndSortedFiles.map(f => f.id)));
    }
  };

  const executeCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    const { error } = await createFolder(newFolderName, currentFolder);
    if (error) {
      toast.error("Greška pri kreiranju foldera: " + error);
    } else {
      toast.success("Folder uspešno kreiran.");
      setNewFolderName("");
      setIsNewFolderDialogOpen(false);
      fetchFiles(currentFolder, undefined, false, true);
    }
  };

  const handleCreateFolder = () => {
    setNewFolderName("");
    setIsNewFolderDialogOpen(true);
  };

  const breadcrumbs = currentFolder.split('/').filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Medija Biblioteka</h1>
          <p className="text-muted-foreground mt-1">
            Upravljanje slikama i dokumentima (S3).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedFiles.size > 0 && (
            <Button variant="destructive" className="gap-2" onClick={handleBulkDeleteClick}>
              <Trash2 className="h-4 w-4" />
              Obriši izabrano ({selectedFiles.size})
            </Button>
          )}
          
          <Button variant="secondary" className="gap-2" onClick={handleCreateFolder}>
            <FolderPlus className="h-4 w-4" />
            Novi folder
          </Button>
          
          <input 
            type="file" 
            id="media-upload" 
            className="hidden" 
            onChange={handleFileUpload} 
            disabled={isUploading}
          />
          <Button 
            className="gap-2 cursor-pointer" 
            disabled={isUploading}
            onClick={() => document.getElementById('media-upload')?.click()}
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {isUploading ? "Otpremanje..." : "Dodaj fajl"}
          </Button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 px-3 py-2 rounded-md border">
        <div className="flex items-center text-sm text-muted-foreground overflow-x-auto whitespace-nowrap">
          <button 
            onClick={() => navigateUp(-1)} 
            className={`hover:text-foreground transition-colors ${breadcrumbs.length === 0 ? 'text-foreground font-medium' : ''}`}
          >
            Početna
          </button>
          {breadcrumbs.map((part, index) => (
            <div key={index} className="flex items-center">
              <ChevronRight className="h-4 w-4 mx-1 opacity-50" />
              <button 
                onClick={() => navigateUp(index)}
                className={`hover:text-foreground transition-colors ${index === breadcrumbs.length - 1 ? 'text-foreground font-medium' : ''}`}
              >
                {getBreadcrumbLabel(part, index, breadcrumbs)}
              </button>
            </div>
          ))}
        </div>

        {isMonthFolder && (
          <div className="flex flex-wrap items-center gap-2">
            {flattenMonth && listMeta?.flattened && (
              <Badge variant="secondary" className="text-xs font-normal gap-1.5">
                <Layers className="h-3.5 w-3.5 text-accent" />
                Ujedinjeno iz {listMeta.advmoFoldersCount} podfoldera
                {hideWpThumbnails && listMeta.hiddenVariantsCount > 0
                  ? ` · skriveno ${listMeta.hiddenVariantsCount} WP duplikata`
                  : ""}
              </Badge>
            )}
            {flattenMonth && (
              <Button
                type="button"
                variant={hideWpThumbnails ? "outline" : "secondary"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setHideWpThumbnails((prev) => !prev)}
              >
                {hideWpThumbnails ? "Prikaži i WP veličine" : "Samo originali"}
              </Button>
            )}
            <Button
              type="button"
              variant={flattenMonth ? "outline" : "secondary"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setFlattenMonth((prev) => !prev)}
            >
              {flattenMonth ? "Klasičan prikaz foldera" : "Ujedinjeni prikaz meseca"}
            </Button>
          </div>
        )}
      </div>

      {isMonthFolder && flattenMonth && listMeta?.truncated && (
        <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-md px-3 py-2">
          Mesec sadrži više od 25.000 S3 objekata — prikazan je prvi deo. Za potpun pregled uključite „Klasičan prikaz foldera”.
        </p>
      )}

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center bg-card p-2 rounded-md border gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="sm" onClick={selectAll} className="gap-2">
            <CheckSquare className="h-4 w-4" />
            {selectedFiles.size === filteredAndSortedFiles.length && filteredAndSortedFiles.length > 0 ? "Poništi sve" : "Izaberi sve"}
          </Button>
          <div className="text-sm text-muted-foreground tabular-nums">
            Ukupno: {filteredAndSortedFiles.length} {nextCursor ? '+' : ''}
            {displayedFiles.length < filteredAndSortedFiles.length
              ? ` (prikazano ${displayedFiles.length})`
              : ""}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] sm:flex-none sm:w-[220px]">
            <Search className="h-4 w-4 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pretraži po imenu..."
              className="h-9 pl-8 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Obriši pretragu"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Select value={sortBy} onValueChange={(val: SortOption) => setSortBy(val)}>
            <SelectTrigger className="w-[170px] h-9">
              <SelectValue placeholder="Sortiraj..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date_desc">Najnovije prvo</SelectItem>
              <SelectItem value="date_asc">Najstarije prvo</SelectItem>
              <SelectItem value="name_asc">Po imenu (A-Z)</SelectItem>
              <SelectItem value="name_desc">Po imenu (Z-A)</SelectItem>
              <SelectItem value="size_desc">Veličina (Najveće)</SelectItem>
              <SelectItem value="size_asc">Veličina (Najmanje)</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex border rounded-md overflow-hidden bg-background">
            <Button 
              variant="ghost" 
              size="icon" 
              className={`h-9 w-9 rounded-none ${viewMode === 'grid' ? 'bg-muted' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Prikaz mreže"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={`h-9 w-9 rounded-none ${viewMode === 'list' ? 'bg-muted' : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="Prikaz liste"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className={`rounded-md border bg-card ${viewMode === 'grid' ? 'p-6' : ''} min-h-[400px]`}>
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin" />
            {isMonthFolder && flattenMonth && (
              <p className="text-xs">Ujedinjavam slike iz ovog meseca...</p>
            )}
          </div>
        ) : filteredAndSortedFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground space-y-4">
            <FolderIcon className="h-12 w-12 opacity-20" />
            <p>{searchQuery ? "Nema rezultata za unetu pretragu." : "Ovaj folder je prazan."}</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayedFiles.map(file => {
              const isImage = !file.isFolder && !!file.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
              const isSelected = selectedFiles.has(file.id);
              const folderLabel = file.isFolder ? getFolderDisplayLabel(file.name, currentFolder) : null;
              const thumbUrl = isImage
                ? getOptimizedMediaUrl(file.url, { width: 320, height: 320 })
                : file.url;
              
              return (
                <Card 
                  key={file.id} 
                  className={`overflow-hidden group relative transition-all ${isSelected ? 'ring-2 ring-primary border-primary' : ''}`}
                  onDoubleClick={() => file.isFolder && navigateToFolder(file.id)}
                >
                  <div className={`absolute top-2 left-2 z-10 transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'}`}>
                    <Checkbox 
                      checked={isSelected} 
                      onCheckedChange={() => toggleSelection(file.id)}
                      className={isSelected ? "bg-primary" : "bg-background/80 data-[state=checked]:bg-primary"}
                    />
                  </div>

                  <div 
                    className="aspect-square bg-muted flex items-center justify-center relative overflow-hidden cursor-pointer"
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('[role="checkbox"]')) return;
                      if (file.isFolder) {
                        navigateToFolder(file.id);
                      } else {
                        toggleSelection(file.id);
                      }
                    }}
                  >
                    {file.isFolder ? (
                       <FolderIcon className="h-16 w-16 text-muted-foreground/60 transition-transform group-hover:scale-110" />
                    ) : isImage ? (
                      <img 
                        src={thumbUrl} 
                        alt={file.name} 
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (e.currentTarget.src !== file.url) {
                            e.currentTarget.src = file.url;
                          }
                        }}
                        className={`object-cover w-full h-full transition-transform ${isSelected ? 'scale-95 rounded-md' : 'group-hover:scale-105'}`}
                      />
                    ) : (
                      <FileText className={`h-12 w-12 text-muted-foreground ${isSelected ? 'opacity-100' : 'opacity-50'}`} />
                    )}
                    
                    {/* Hover Actions (Only for files) */}
                    {!file.isFolder && (
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); window.open(file.url, '_blank'); }} title="Pregledaj original">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleCopyUrl(file.url); }} title="Kopiraj link">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleDeleteClick(file); }} title="Obriši">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3 text-xs border-t bg-card">
                    <p className="truncate font-medium flex items-center gap-1" title={file.isFolder ? folderLabel?.title : file.id}>
                      {file.isFolder ? folderLabel?.title : file.name}
                    </p>
                    <p className="text-muted-foreground mt-1 tabular-nums truncate">
                      {file.isFolder
                        ? folderLabel?.subtitle
                        : `${(file.size / 1024).toFixed(1)} KB${file.variantCount ? ` · +${file.variantCount} WP` : ""}`}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th scope="col" className="p-4 w-10">
                    <Checkbox 
                      checked={selectedFiles.size === filteredAndSortedFiles.length && filteredAndSortedFiles.length > 0} 
                      onCheckedChange={selectAll}
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 font-medium">Ime</th>
                  <th scope="col" className="px-6 py-3 font-medium">Veličina</th>
                  <th scope="col" className="px-6 py-3 font-medium">Datum</th>
                  <th scope="col" className="px-6 py-3 font-medium text-right">Akcije</th>
                </tr>
              </thead>
              <tbody>
                {displayedFiles.map((file) => {
                  const isImage = !file.isFolder && !!file.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
                  const isSelected = selectedFiles.has(file.id);
                  const folderLabel = file.isFolder ? getFolderDisplayLabel(file.name, currentFolder) : null;
                  const thumbUrl = isImage
                    ? getOptimizedMediaUrl(file.url, { width: 120, height: 120 })
                    : file.url;
                  
                  return (
                    <tr 
                      key={file.id} 
                      className={`border-b hover:bg-muted/50 transition-colors cursor-pointer ${isSelected ? 'bg-muted' : ''}`}
                      onClick={() => file.isFolder ? navigateToFolder(file.id) : toggleSelection(file.id)}
                    >
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          checked={isSelected} 
                          onCheckedChange={() => toggleSelection(file.id)}
                        />
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded overflow-hidden bg-muted flex items-center justify-center shrink-0">
                            {file.isFolder ? (
                               <FolderIcon className="h-5 w-5 text-muted-foreground" />
                            ) : isImage ? (
                              <img
                                src={thumbUrl}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  if (e.currentTarget.src !== file.url) {
                                    e.currentTarget.src = file.url;
                                  }
                                }}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <FileText className="h-5 w-5 text-muted-foreground opacity-50" />
                            )}
                          </div>
                          <span className={`font-medium max-w-[200px] sm:max-w-[340px] truncate ${file.isFolder ? 'text-primary' : ''}`} title={file.isFolder ? folderLabel?.title : file.id}>
                            {file.isFolder ? folderLabel?.title : file.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-muted-foreground tabular-nums">
                        {file.isFolder
                          ? '-'
                          : `${(file.size / 1024).toFixed(1)} KB${file.variantCount ? ` (+${file.variantCount})` : ""}`}
                      </td>
                      <td className="px-6 py-3 text-muted-foreground tabular-nums">
                        {file.isFolder ? '-' : new Date(file.created_at).toLocaleDateString('sr-RS')}
                      </td>
                      <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        {!file.isFolder && (
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.open(file.url, '_blank')} title="Pregledaj original">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCopyUrl(file.url)} title="Kopiraj link">
                              <Copy className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteClick(file)} title="Obriši">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Client-side progressive batching for flattened month listings */}
        {!isLoading && remainingCount > 0 && (
          <div className="flex flex-wrap justify-center gap-2 p-6 border-t mt-4 bg-muted/20">
            <Button
              variant="outline"
              onClick={() => setVisibleCount((prev) => prev + VISIBLE_BATCH_STEP)}
              className="min-w-[200px]"
            >
              Prikaži još ({Math.min(VISIBLE_BATCH_STEP, remainingCount)} od preostalih {remainingCount})
            </Button>
            {remainingCount > VISIBLE_BATCH_STEP && (
              <Button
                variant="ghost"
                onClick={() => setVisibleCount(filteredAndSortedFiles.length)}
                className="text-muted-foreground"
              >
                Prikaži sve ({filteredAndSortedFiles.length})
              </Button>
            )}
          </div>
        )}

        {/* S3 Cursor Pagination (classic folder mode) */}
        {nextCursor && (
          <div className="flex justify-center p-6 border-t mt-4 bg-muted/20">
            <Button 
              variant="outline" 
              onClick={loadMore} 
              disabled={isLoadingMore}
              className="w-full sm:w-auto min-w-[200px]"
            >
              {isLoadingMore ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {isLoadingMore ? "Učitavanje..." : "Učitaj još"}
            </Button>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <Dialog open={isNewFolderDialogOpen} onOpenChange={setIsNewFolderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novi folder</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              autoFocus
              placeholder="Unesite naziv novog foldera..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  executeCreateFolder();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewFolderDialogOpen(false)}>Otkaži</Button>
            <Button onClick={executeCreateFolder} disabled={!newFolderName.trim()}>Kreiraj</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!fileToDelete} onOpenChange={(open) => !open && setFileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Da li ste sigurni?</AlertDialogTitle>
            <AlertDialogDescription>
              Fajl <strong>{fileToDelete?.name}</strong> će biti trajno obrisan. Ova akcija ne može biti poništena.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction onClick={executeDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Obriši</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isBulkDeleteOpen} onOpenChange={setIsBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Da li ste sigurni?</AlertDialogTitle>
            <AlertDialogDescription>
              Selektovani fajlovi ({selectedFiles.size}) će biti trajno obrisani. Ova akcija ne može biti poništena.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction onClick={executeBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Obriši sve</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
