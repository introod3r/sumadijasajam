import { useState, useEffect, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { listMedia, uploadMedia, deleteMedia, deleteMediaMultiple, createFolder, MediaFile } from "@/lib/api/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Upload, Trash2, Copy, FileText, Image as ImageIcon, Eye, LayoutGrid, List, CheckSquare, Folder as FolderIcon, ChevronRight, FolderPlus } from "lucide-react";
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

function AdminMediaPage() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  
  // Navigation & Pagination State
  const [currentFolder, setCurrentFolder] = useState<string>("");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Dialog States
  const [isNewFolderDialogOpen, setIsNewFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [fileToDelete, setFileToDelete] = useState<MediaFile | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchFiles = async (folder: string = "", cursor?: string, append: boolean = false) => {
    if (!append) setIsLoading(true);
    else setIsLoadingMore(true);

    const { data, nextCursor: newCursor, error } = await listMedia(folder, cursor);
    
    if (error) {
      toast.error("Greška pri učitavanju medija: " + error.message);
    } else {
      setFiles(prev => append ? [...prev, ...data] : data);
      setNextCursor(newCursor);
      // Clear selection on new folder load
      if (!append) setSelectedFiles(new Set());
    }
    
    if (!append) setIsLoading(false);
    else setIsLoadingMore(false);
  };

  useEffect(() => {
    fetchFiles(currentFolder);
  }, [currentFolder]);

  const loadMore = () => {
    if (nextCursor) {
      fetchFiles(currentFolder, nextCursor, true);
    }
  };

  const navigateToFolder = (folderId: string) => {
    setCurrentFolder(folderId);
  };

  const navigateUp = (index: number) => {
    const parts = currentFolder.split('/').filter(Boolean);
    if (index === -1) {
      setCurrentFolder("");
    } else {
      setCurrentFolder(parts.slice(0, index + 1).join('/') + '/');
    }
  };

  const sortedFiles = useMemo(() => {
    // We always want folders to appear first
    const folders = files.filter(f => f.isFolder);
    const regularFiles = files.filter(f => !f.isFolder);

    const sortFn = (a: MediaFile, b: MediaFile) => {
      switch (sortBy) {
        case "date_desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "date_asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "size_desc":
          return b.size - a.size;
        case "size_asc":
          return a.size - b.size;
        default:
          return 0;
      }
    };

    return [...folders.sort(sortFn), ...regularFiles.sort(sortFn)];
  }, [files, sortBy]);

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
      fetchFiles(currentFolder);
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
      fetchFiles(currentFolder);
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
      fetchFiles(currentFolder);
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
    if (selectedFiles.size === files.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(files.map(f => f.id)));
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
      fetchFiles(currentFolder);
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
      <div className="flex items-center text-sm bg-muted/30 px-3 py-2 rounded-md border text-muted-foreground overflow-x-auto whitespace-nowrap">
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
              {part}
            </button>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-card p-2 rounded-md border gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={selectAll} className="gap-2">
            <CheckSquare className="h-4 w-4" />
            {selectedFiles.size === files.length && files.length > 0 ? "Poništi sve" : "Izaberi sve"}
          </Button>
          <div className="text-sm text-muted-foreground">
            Ukupno: {files.length} fajlova {nextCursor ? '+' : ''}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={sortBy} onValueChange={(val: SortOption) => setSortBy(val)}>
            <SelectTrigger className="w-[180px] h-9">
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
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={`h-9 w-9 rounded-none ${viewMode === 'list' ? 'bg-muted' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className={`rounded-md border bg-card ${viewMode === 'grid' ? 'p-6' : ''} min-h-[400px]`}>
        {isLoading ? (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground space-y-4">
            <FolderIcon className="h-12 w-12 opacity-20" />
            <p>Ovaj folder je prazan.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {sortedFiles.map(file => {
              const isImage = !file.isFolder && !!file.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
              const isSelected = selectedFiles.has(file.id);
              
              return (
                <Card 
                  key={file.id} 
                  className={`overflow-hidden group relative transition-all ${isSelected ? 'ring-2 ring-primary border-primary' : ''}`}
                  onDoubleClick={() => file.isFolder && navigateToFolder(file.id)}
                >
                  <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <Checkbox 
                      checked={isSelected} 
                      onCheckedChange={() => toggleSelection(file.id)}
                      className="bg-background/80 data-[state=checked]:bg-primary"
                    />
                  </div>
                  {/* Always show checkbox if selected */}
                  {isSelected && (
                    <div className="absolute top-2 left-2 z-10">
                      <Checkbox 
                        checked={isSelected} 
                        onCheckedChange={() => toggleSelection(file.id)}
                        className="bg-primary"
                      />
                    </div>
                  )}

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
                        src={file.url} 
                        alt={file.name} 
                        className={`object-cover w-full h-full transition-transform ${isSelected ? 'scale-95 rounded-md' : 'group-hover:scale-105'}`}
                      />
                    ) : (
                      <FileText className={`h-12 w-12 text-muted-foreground ${isSelected ? 'opacity-100' : 'opacity-50'}`} />
                    )}
                    
                    {/* Hover Actions (Only for files) */}
                    {!file.isFolder && (
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button variant="secondary" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); window.open(file.url, '_blank'); }} title="Pregledaj">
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
                    <p className="truncate font-medium flex items-center gap-1" title={file.name}>
                      {file.name}
                    </p>
                    <p className="text-muted-foreground mt-1">
                      {file.isFolder ? 'Folder' : `${(file.size / 1024).toFixed(1)} KB`}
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
                      checked={selectedFiles.size === files.length && files.length > 0} 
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
                {sortedFiles.map((file) => {
                  const isImage = !file.isFolder && !!file.name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i);
                  const isSelected = selectedFiles.has(file.id);
                  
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
                              <img src={file.url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <FileText className="h-5 w-5 text-muted-foreground opacity-50" />
                            )}
                          </div>
                          <span className={`font-medium max-w-[200px] sm:max-w-[300px] truncate ${file.isFolder ? 'text-primary' : ''}`} title={file.name}>
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-muted-foreground">
                        {file.isFolder ? '-' : `${(file.size / 1024).toFixed(1)} KB`}
                      </td>
                      <td className="px-6 py-3 text-muted-foreground">
                        {file.isFolder ? '-' : new Date(file.created_at).toLocaleDateString('sr-RS')}
                      </td>
                      <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        {!file.isFolder && (
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.open(file.url, '_blank')} title="Pregledaj">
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
        
        {/* Pagination: Load More */}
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
