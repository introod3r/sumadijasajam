import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listMedia, uploadMedia, MediaFile, createFolder } from "@/lib/api/storage";
import { Loader2, Search, Folder as FolderIcon, ChevronRight, Upload, Check, ImageIcon, FolderPlus, X } from "lucide-react";
import { toast } from "sonner";

interface MediaPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
  title?: string;
}

export function MediaPickerModal({
  open,
  onOpenChange,
  onSelect,
  title = "Izaberite sliku iz medijske biblioteke",
}: MediaPickerModalProps) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFolder, setCurrentFolder] = useState<string>("");
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [showFolderInput, setShowFolderInput] = useState(false);
  const fetchFiles = async (folder: string = "", cursor?: string, append: boolean = false) => {
    if (!append) setIsLoading(true);
    else setIsLoadingMore(true);

    const { data, nextCursor: newCursor, error } = await listMedia(folder, cursor);

    if (error) {
      toast.error("Greška pri učitavanju medija: " + error.message);
    } else {
      setFiles((prev) => (append ? [...prev, ...data] : data));
      setNextCursor(newCursor);
    }

    if (!append) setIsLoading(false);
    else setIsLoadingMore(false);
  };

  useEffect(() => {
    if (open) {
      fetchFiles(currentFolder);
    }
  }, [open, currentFolder]);

  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return files;
    const q = searchQuery.toLowerCase();
    return files.filter((f) => f.name.toLowerCase().includes(q));
  }, [files, searchQuery]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);

    const targetFolder = currentFolder.replace(/\/$/, "");
    const { data, error } = await uploadMedia(file, targetFolder);

    setIsUploading(false);
    if (error) {
      toast.error("Greška pri otpremanju: " + error.message);
    } else if (data) {
      toast.success("Slika uspešno otpremljena!");
      setSelectedUrl(data.url);
      fetchFiles(currentFolder);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    setIsCreatingFolder(true);
    const { error } = await createFolder(newFolderName, currentFolder);
    setIsCreatingFolder(false);
    
    if (error) {
      toast.error("Greška pri kreiranju foldera: " + error.message);
    } else {
      toast.success("Folder uspešno kreiran!");
      setNewFolderName("");
      setShowFolderInput(false);
      fetchFiles(currentFolder);
    }
  };

  const handleConfirmSelect = () => {
    if (selectedUrl) {
      onSelect(selectedUrl);
      onOpenChange(false);
    }
  };

  const breadcrumbs = useMemo(() => {
    if (!currentFolder) return [];
    return currentFolder.split("/").filter(Boolean);
  }, [currentFolder]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-6 gap-4">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="text-xl font-display font-semibold flex items-center justify-between">
            <span>{title}</span>
            <div className="flex items-center gap-2">
              {showFolderInput ? (
                <div className="flex items-center gap-2 mr-2">
                  <Input 
                    value={newFolderName} 
                    onChange={(e) => setNewFolderName(e.target.value)} 
                    placeholder="Ime foldera..." 
                    className="h-8 w-32 text-sm font-normal"
                    autoFocus
                  />
                  <Button size="sm" onClick={handleCreateFolder} disabled={isCreatingFolder} className="px-2 h-8">
                    {isCreatingFolder ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowFolderInput(false)} className="px-2 h-8">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setShowFolderInput(true)} className="gap-2">
                  <FolderPlus className="h-4 w-4" />
                  Novi folder
                </Button>
              )}
              
              <input
                type="file"
                id="modal-upload"
                className="hidden"
                accept="image/*"
                onChange={handleUpload}
                disabled={isUploading}
              />
              <Button
                variant="outline"
                size="sm"
                className="gap-2 cursor-pointer"
                onClick={() => document.getElementById("modal-upload")?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Otpremi novu sliku
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Toolbar & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/40 p-3 rounded-lg border">
          {/* Breadcrumbs */}
          <div className="flex items-center text-sm font-medium gap-1 text-muted-foreground overflow-x-auto">
            <button
              onClick={() => setCurrentFolder("")}
              className={`hover:text-foreground transition-colors ${!currentFolder ? "text-foreground font-semibold" : ""}`}
            >
              Root
            </button>
            {breadcrumbs.map((folder, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                <button
                  onClick={() =>
                    setCurrentFolder(breadcrumbs.slice(0, idx + 1).join("/") + "/")
                  }
                  className={`hover:text-foreground transition-colors ${idx === breadcrumbs.length - 1 ? "text-foreground font-semibold" : ""}`}
                >
                  {folder}
                </button>
              </div>
            ))}
          </div>

          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretraži fajlove..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>

        {/* File Grid */}
        <div className="flex-1 overflow-y-auto min-h-0 pr-1">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-muted-foreground gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span>Učitavanje fotografija iz skladišta...</span>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2 p-8 border border-dashed rounded-lg">
              <ImageIcon className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm font-medium">Nema pronađenih fotografija u ovom folderu.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredFiles.map((file) => {
                if (file.isFolder) {
                  return (
                    <button
                      key={file.id}
                      onClick={() => setCurrentFolder(file.id)}
                      className="flex flex-col items-center justify-center p-4 border rounded-lg hover:border-primary hover:bg-accent/40 transition-all text-center group"
                    >
                      <FolderIcon className="h-10 w-10 text-amber-500 fill-amber-500/20 group-hover:scale-105 transition-transform" />
                      <span className="text-xs font-medium mt-2 line-clamp-1 w-full text-foreground">
                        {file.name}
                      </span>
                    </button>
                  );
                }

                const isSelected = selectedUrl === file.url;

                return (
                  <div
                    key={file.id}
                    onClick={() => setSelectedUrl(file.url)}
                    className={`relative group rounded-lg overflow-hidden border cursor-pointer aspect-square bg-muted/30 transition-all ${
                      isSelected
                        ? "ring-2 ring-primary border-primary shadow-md scale-[0.98]"
                        : "hover:border-primary/60 hover:shadow-sm"
                    }`}
                  >
                    <img
                      src={file.url}
                      alt={file.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />

                    {/* Selection overlay */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="bg-primary text-primary-foreground p-1.5 rounded-full shadow-lg">
                          <Check className="h-5 w-5" />
                        </div>
                      </div>
                    )}

                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[11px] font-medium truncate">{file.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {nextCursor && (
            <div className="mt-4 text-center pb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchFiles(currentFolder, nextCursor, true)}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Učitaj još fotografija
              </Button>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t pt-3 flex items-center justify-between">
          <div className="text-xs text-muted-foreground truncate max-w-md">
            {selectedUrl ? (
              <span className="font-mono text-foreground font-medium">
                Izabrano: {selectedUrl.split("/").pop()}
              </span>
            ) : (
              "Kliknite na fotografiju da je izaberete."
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Otkaži
            </Button>
            <Button onClick={handleConfirmSelect} disabled={!selectedUrl}>
              Potvrdi izbor
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
