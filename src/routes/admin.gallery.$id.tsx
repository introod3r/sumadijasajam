import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { 
  getGalleryAlbumById, 
  updateGalleryAlbum, 
  GalleryAlbum, 
  GalleryImage,
  PublishStatus 
} from "@/lib/api/gallery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Save, 
  Images, 
  Plus, 
  Trash2, 
  Star, 
  Globe, 
  Eye, 
  Calendar, 
  Folder, 
  Upload, 
  Image as ImageIcon,
  CheckCircle2,
  MoveLeft,
  MoveRight,
  Sparkles,
  Link2,
  ExternalLink
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/gallery/$id")({
  loader: async ({ params }) => {
    const album = await getGalleryAlbumById(params.id);
    if (!album) {
      // Create blank default if not found
      return {
        album: {
          id: params.id,
          slug: "novi-album",
          title: "Novi Album",
          category: "Sajmovi",
          date: "2026",
          description: "",
          coverImage: "",
          images: [],
          status: "DRAFT" as PublishStatus,
          createdAt: new Date().toISOString(),
        } as GalleryAlbum,
      };
    }
    return { album };
  },
  component: AdminGalleryEditor,
});

const formInputClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function AdminGalleryEditor() {
  const { album } = Route.useLoaderData() as { album: GalleryAlbum };
  const navigate = useNavigate();

  const [title, setTitle] = useState(album.title || "");
  const [slug, setSlug] = useState(album.slug || "");
  const [category, setCategory] = useState(album.category || "Sajmovi");
  const [date, setDate] = useState(album.date || "2026");
  const [description, setDescription] = useState(album.description || "");
  const [coverImage, setCoverImage] = useState(album.coverImage || "");
  const [status, setStatus] = useState<PublishStatus>(album.status || "DRAFT");
  const [images, setImages] = useState<GalleryImage[]>(album.images || []);

  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerMode, setMediaPickerMode] = useState<"addImages" | "setCover">("addImages");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);

  // Mark dirty
  useEffect(() => {
    setIsDirty(true);
  }, [title, slug, category, date, description, coverImage, status, images]);

  useEffect(() => {
    setIsDirty(false);
  }, []);

  // Keyboard shortcut Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [title, slug, category, date, description, coverImage, status, images]);

  const handleGenerateSlug = () => {
    if (!title) return;
    const generated = title
      .toLowerCase()
      .trim()
      .replace(/[čć]/g, "c")
      .replace(/š/g, "s")
      .replace(/ž/g, "z")
      .replace(/đ/g, "dj")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setSlug(generated);
    toast.info("Generisan nov URL slug: " + generated);
  };

  const handleSave = async () => {
    setIsSaving(true);

    const { error } = await updateGalleryAlbum(album.id, {
      title,
      slug,
      category,
      date,
      description,
      coverImage: coverImage || (images[0]?.url || ""),
      status,
      images,
    });

    setIsSaving(false);

    if (error) {
      toast.error("Greška pri čuvanju albuma: " + error.message);
    } else {
      setIsDirty(false);
      toast.success("Foto album je uspešno sačuvan!", {
        description: `Ukupno ${images.length} fotografija u albumu.`,
      });
    }
  };

  // Add media from picker
  const handleMediaSelect = (url: string) => {
    if (mediaPickerMode === "setCover") {
      setCoverImage(url);
      toast.success("Naslovna slika postavljena!");
    } else {
      // Add as image
      const newImg: GalleryImage = {
        id: "img-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        url,
        caption: "",
        order: images.length,
      };
      setImages((prev) => [...prev, newImg]);
      if (!coverImage) {
        setCoverImage(url);
      }
      toast.success("Slika dodata u album!");
    }
    setIsMediaPickerOpen(false);
  };

  // Add image by URL
  const handleAddByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) {
      toast.error("Unesite validan URL slike");
      return;
    }
    const newImg: GalleryImage = {
      id: "img-" + Date.now(),
      url: customImageUrl.trim(),
      caption: "",
      order: images.length,
    };
    setImages((prev) => [...prev, newImg]);
    if (!coverImage) {
      setCoverImage(customImageUrl.trim());
    }
    toast.success("Slika uspešno dodata!");
    setCustomImageUrl("");
    setIsUrlDialogOpen(false);
  };

  // Delete image
  const handleDeleteImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    toast.success("Slika uklonjena iz albuma.");
  };

  // Set as cover image
  const handleSetCover = (url: string) => {
    setCoverImage(url);
    toast.success("Slika je postavljena kao naslovna!");
  };

  // Move image left/right
  const handleMoveImage = (index: number, direction: "left" | "right") => {
    const targetIdx = direction === "left" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setImages(updated);
  };

  // Update caption
  const handleCaptionChange = (id: string, caption: string) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img))
    );
  };

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      {/* Sticky Header Bar */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-md z-20 py-4 border-b flex flex-wrap items-center justify-between gap-4 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-4 min-w-0">
          <Button variant="outline" size="icon" asChild className="shrink-0">
            <Link to="/admin/gallery">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-display font-semibold tracking-tight truncate">
                {title || "Uređivanje Foto Albuma"}
              </h1>
              {isDirty && (
                <Badge variant="secondary" className="text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30">
                  Nesačuvano
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono mt-0.5">
              <span className="truncate max-w-[140px]" title={album.id}>ID: {album.id}</span>
              <span>•</span>
              <a
                href="/galerija"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline inline-flex items-center gap-1 font-semibold"
                title="Pogledaj galeriju na javnom sajtu"
              >
                <Globe className="h-3 w-3" />
                /galerija/{slug}
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
              <span className="text-muted-foreground/40">•</span>
              <span>{images.length} {images.length === 1 ? "fotografija" : "fotografija"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="gap-2 text-xs"
          >
            <Eye className="h-4 w-4" />
            Pretprikaz uživo
          </Button>
          <Button onClick={handleSave} disabled={isSaving} size="sm" className="gap-2 shadow-md">
            <Save className="h-4 w-4" />
            {isSaving ? "Čuvanje..." : "Sačuvaj izmene"}
            <span className="hidden sm:inline-block text-[10px] opacity-70 bg-black/20 dark:bg-white/20 px-1.5 py-0.5 rounded font-mono">
              Ctrl+S
            </span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Photos Grid & Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-6">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Images className="h-5 w-5 text-accent" />
                  Fotografije u albumu ({images.length})
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Dodajte, rasporedite i opišite fotografije iz galerije manifestacije.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  onClick={() => {
                    setMediaPickerMode("addImages");
                    setIsMediaPickerOpen(true);
                  }}
                  className="gap-1.5 text-xs shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Dodaj iz Medija
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setIsUrlDialogOpen(true)}
                  className="gap-1.5 text-xs"
                >
                  <Link2 className="h-4 w-4" />
                  Dodaj URL
                </Button>
              </div>
            </div>

            {images.length === 0 ? (
              <div className="border border-dashed rounded-xl p-12 text-center bg-surface/30 space-y-3">
                <div className="h-12 w-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-sm">Ovaj album još nema fotografija</p>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Izaberite slike iz medijske biblioteke ili unesite direktne linkove fotografija.
                  </p>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => {
                    setMediaPickerMode("addImages");
                    setIsMediaPickerOpen(true);
                  }}
                  className="gap-2 text-xs mt-2"
                >
                  <Plus className="h-4 w-4" />
                  Izaberi fotografije
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {images.map((img, idx) => {
                  const isCover = coverImage === img.url;
                  return (
                    <div 
                      key={img.id || idx} 
                      className={`group border rounded-xl overflow-hidden bg-card transition-all hover:shadow-md ${
                        isCover ? "ring-2 ring-accent border-transparent" : "border-border"
                      }`}
                    >
                      <div className="relative aspect-video bg-muted overflow-hidden">
                        <img 
                          src={img.url} 
                          alt={img.caption || `Slika ${idx + 1}`} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isCover && (
                          <div className="absolute top-2 left-2 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm">
                            <Star className="h-3 w-3 fill-current" /> Naslovna slika
                          </div>
                        )}

                        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-xs p-1 rounded-lg">
                          {!isCover && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleSetCover(img.url)}
                              className="h-7 w-7 text-white hover:text-accent hover:bg-white/20"
                              title="Postavi kao naslovnu sliku"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={idx === 0}
                            onClick={() => handleMoveImage(idx, "left")}
                            className="h-7 w-7 text-white hover:bg-white/20 disabled:opacity-30"
                            title="Pomeri ulevo"
                          >
                            <MoveLeft className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={idx === images.length - 1}
                            onClick={() => handleMoveImage(idx, "right")}
                            className="h-7 w-7 text-white hover:bg-white/20 disabled:opacity-30"
                            title="Pomeri udesno"
                          >
                            <MoveRight className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteImage(img.id)}
                            className="h-7 w-7 text-destructive hover:bg-white/20"
                            title="Ukloni sliku"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="p-3 space-y-1.5">
                        <Input 
                          placeholder="Opis slike / Legenda..." 
                          value={img.caption || ""} 
                          onChange={(e) => handleCaptionChange(img.id, e.target.value)}
                          className="h-8 text-xs bg-muted/40"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-semibold text-base border-b pb-3">Opis i Detalji Manifestacije</h3>
            <div className="space-y-2">
              <Label htmlFor="description">Tekstualni opis albuma</Label>
              <Textarea 
                id="description" 
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Unesite kratak izveštaj ili opis manifestacije koji će se prikazati posetiocima..."
              />
            </div>
          </Card>
        </div>

        {/* Right Column: Sidebar Options */}
        <div className="space-y-6">
          <Card className="p-6 space-y-5">
            <h3 className="font-semibold text-base border-b pb-3">Osnovna Podešavanja</h3>
            
            <div className="space-y-2">
              <Label htmlFor="title">Naziv Albuma</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="npr. Sajam Poljoprivrede 2025"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="slug">URL Slug</Label>
                <button 
                  type="button" 
                  onClick={handleGenerateSlug}
                  className="text-[11px] text-accent hover:underline flex items-center gap-1"
                >
                  <Sparkles className="h-3 w-3" /> Auto-slug
                </button>
              </div>
              <div className="flex items-center">
                <span className="bg-muted border border-r-0 px-2.5 py-2 rounded-l-md text-xs text-muted-foreground h-10 flex items-center font-mono">
                  /galerija/
                </span>
                <Input 
                  id="slug" 
                  className="rounded-l-none text-xs font-mono"
                  value={slug} 
                  onChange={(e) => setSlug(e.target.value)} 
                  placeholder="sajam-poljoprivrede-2025"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategorija / Folder</Label>
              <Input
                id="category"
                list="gallery-categories"
                placeholder="npr. Sajmovi, Kongresi, Manifestacije..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <datalist id="gallery-categories">
                <option value="Sajmovi" />
                <option value="Kongresi" />
                <option value="Manifestacije" />
                <option value="Svečanosti i dodele" />
                <option value="Arhiva" />
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Datum / Sezona</Label>
              <Input
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="npr. Septembar 2025"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Status Objavljivanja</Label>
              <select
                id="status"
                className={formInputClass}
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
              >
                <option value="DRAFT">DRAFT (Samo za administratore)</option>
                <option value="REVIEW">REVIEW (Na pregledu)</option>
                <option value="PUBLISHED">PUBLISHED (Javno objavljeno)</option>
                <option value="ARCHIVED">ARCHIVED (Arhivirano)</option>
              </select>
            </div>
          </Card>

          {/* Cover Photo Card */}
          <Card className="p-6 space-y-4">
            <h3 className="font-semibold text-base border-b pb-3 flex items-center justify-between">
              <span>Naslovna Slika</span>
              {coverImage && (
                <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-500/30">
                  Definisana
                </Badge>
              )}
            </h3>

            {coverImage ? (
              <div className="space-y-3">
                <div className="aspect-video rounded-lg overflow-hidden border bg-muted relative group">
                  <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setMediaPickerMode("setCover");
                        setIsMediaPickerOpen(true);
                      }}
                      className="text-xs gap-1"
                    >
                      Promeni
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => setCoverImage("")}
                      className="text-xs gap-1"
                    >
                      Ukloni
                    </Button>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground truncate font-mono">
                  {coverImage}
                </p>
              </div>
            ) : (
              <div className="border border-dashed rounded-lg p-6 text-center space-y-2 bg-muted/20">
                <ImageIcon className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
                <p className="text-xs text-muted-foreground">
                  Izaberite naslovnu sliku koja će predstavljati album na sajtu.
                </p>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setMediaPickerMode("setCover");
                    setIsMediaPickerOpen(true);
                  }}
                  className="text-xs gap-1.5"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Postavi naslovnu
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal 
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        onSelect={handleMediaSelect}
        title={mediaPickerMode === "setCover" ? "Izaberite naslovnu sliku albuma" : "Dodajte fotografiju u album"}
      />

      {/* URL Image Add Dialog */}
      <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Dodaj sliku preko Web linka</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddByUrl} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="customImageUrl">URL Slike</Label>
              <Input 
                id="customImageUrl"
                placeholder="https://images.unsplash.com/photo-..."
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsUrlDialogOpen(false)}>
                Odustani
              </Button>
              <Button type="submit">Dodaj Sliku</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Live Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-accent" />
              Pretprikaz Galerije: {title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="relative aspect-[21/9] rounded-xl overflow-hidden bg-muted">
              <img 
                src={coverImage || (images[0]?.url || "")} 
                alt={title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
                <Badge className="w-fit bg-accent text-accent-foreground mb-2">{category}</Badge>
                <h1 className="text-2xl sm:text-3xl font-display font-bold">{title}</h1>
                <p className="text-sm text-white/80">{date}</p>
              </div>
            </div>

            {description && (
              <p className="text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}

            <div>
              <h3 className="font-semibold text-lg mb-4">Sve fotografije ({images.length})</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {images.map((img, i) => (
                  <div key={img.id || i} className="group relative aspect-video rounded-lg overflow-hidden bg-muted">
                    <img src={img.url} alt={img.caption || `Slika ${i+1}`} className="w-full h-full object-cover" />
                    {img.caption && (
                      <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                        {img.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
