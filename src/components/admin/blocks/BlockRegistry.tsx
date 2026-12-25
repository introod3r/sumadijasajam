import React, { useState, useMemo, useEffect } from "react";
import {
  AnyBlockType,
  HeroBlockType,
  RichTextBlockType,
  ImageBlockType,
  GalleryBlockType,
} from "@/lib/cms/blocks";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FolderOpen, Plus, Trash2, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WysiwygEditor } from "@/components/admin/WysiwygEditor";

// 1. Types for Editor Components
interface BlockEditorProps<T> {
  data: T;
  onChange: (data: T) => void;
}

// 2. Editor Component: Hero
export function HeroBlockEditor({ data, onChange }: BlockEditorProps<HeroBlockType>) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Naslov</Label>
        <Input 
          value={data.title} 
          onChange={(e) => onChange({ ...data, title: e.target.value })} 
          placeholder="Glavni naslov (H1)"
        />
      </div>
      <div className="space-y-2">
        <Label>Podnaslov (opciono)</Label>
        <Input 
          value={data.subtitle || ""} 
          onChange={(e) => onChange({ ...data, subtitle: e.target.value })} 
          placeholder="Kratak opis ispod naslova"
        />
      </div>
      <div className="space-y-2">
        <Label>Naslovna Slika</Label>
        <div className="flex gap-2">
          <Input 
            value={data.image_url || ""} 
            onChange={(e) => onChange({ ...data, image_url: e.target.value })} 
            placeholder="Izaberi iz medija ili unesi URL"
          />
          <Button type="button" variant="outline" className="shrink-0" onClick={() => setIsPickerOpen(true)}>
            <FolderOpen className="h-4 w-4 mr-2" />
            Browse
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Dugme: Tekst</Label>
          <Input 
            value={data.cta_label || ""} 
            onChange={(e) => onChange({ ...data, cta_label: e.target.value })} 
            placeholder="Npr: Saznaj više"
          />
        </div>
        <div className="space-y-2">
          <Label>Dugme: Link</Label>
          <Input 
            value={data.cta_url || ""} 
            onChange={(e) => onChange({ ...data, cta_url: e.target.value })} 
            placeholder="/kontakt"
          />
        </div>
      </div>

      <MediaPickerModal 
        open={isPickerOpen} 
        onOpenChange={setIsPickerOpen} 
        onSelect={(url) => onChange({ ...data, image_url: url })} 
        title="Izaberi sliku za Hero sekciju" 
      />
    </div>
  );
}

// 3. Editor Component: Rich Text
export function RichTextBlockEditor({ data, onChange }: BlockEditorProps<RichTextBlockType>) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Tekst sadržaj</Label>
      </div>
      <Tabs defaultValue="wysiwyg" className="w-full">
        <TabsList className="mb-2 w-full justify-start rounded-b-none border-b h-auto p-0 bg-transparent">
          <TabsTrigger 
            value="wysiwyg" 
            className="rounded-none rounded-t-md data-[state=active]:bg-muted data-[state=active]:shadow-none border-t border-l border-r border-transparent data-[state=active]:border-border px-4 py-2"
          >
            Vizuelni Editor
          </TabsTrigger>
          <TabsTrigger 
            value="html"
            className="rounded-none rounded-t-md data-[state=active]:bg-muted data-[state=active]:shadow-none border-t border-l border-r border-transparent data-[state=active]:border-border px-4 py-2"
          >
            HTML Kod
          </TabsTrigger>
        </TabsList>
        <TabsContent value="wysiwyg" className="mt-0">
          <WysiwygEditor 
            value={data.content} 
            onChange={(content) => onChange({ ...data, content })} 
          />
        </TabsContent>
        <TabsContent value="html" className="mt-0">
          <Textarea 
            rows={12}
            value={data.content} 
            onChange={(e) => onChange({ ...data, content: e.target.value })} 
            placeholder="<p>Unesite HTML kod ovde...</p>"
            className="font-mono text-sm bg-muted/30"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// 4. Editor Component: Image
export function ImageBlockEditor({ data, onChange }: BlockEditorProps<ImageBlockType>) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Slika</Label>
        <div className="flex gap-2">
          <Input 
            value={data.image_url} 
            onChange={(e) => onChange({ ...data, image_url: e.target.value })} 
            placeholder="Izaberi iz medija ili unesi URL"
          />
          <Button type="button" variant="outline" className="shrink-0" onClick={() => setIsPickerOpen(true)}>
            <FolderOpen className="h-4 w-4 mr-2" />
            Browse
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Alt tekst</Label>
        <Input 
          value={data.alt_text || ""} 
          onChange={(e) => onChange({ ...data, alt_text: e.target.value })} 
          placeholder="Opis slike za SEO i slepe osobe"
        />
      </div>
      <div className="space-y-2">
        <Label>Potpis slike (Caption)</Label>
        <Input 
          value={data.caption || ""} 
          onChange={(e) => onChange({ ...data, caption: e.target.value })} 
          placeholder="Tekst ispod slike"
        />
      </div>

      <MediaPickerModal 
        open={isPickerOpen} 
        onOpenChange={setIsPickerOpen} 
        onSelect={(url) => onChange({ ...data, image_url: url })} 
        title="Izaberi sliku" 
      />
    </div>
  );
}

import { getGalleryAlbums, GalleryAlbum } from "@/lib/api/gallery";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Images, LayoutGrid, SlidersHorizontal, Sparkles, ExternalLink } from "lucide-react";
import { Link } from "@tanstack/react-router";

// 5. Editor Component: Gallery
export function GalleryBlockEditor({ data, onChange }: BlockEditorProps<GalleryBlockType>) {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>(data.album_id ? "album" : "custom");

  useEffect(() => {
    getGalleryAlbums().then((res) => setAlbums(res));
  }, []);

  const selectedAlbum = useMemo(() => {
    if (!data.album_id) return null;
    return albums.find((a) => a.id === data.album_id) || null;
  }, [albums, data.album_id]);

  const handleSelectAlbum = (albumId: string) => {
    const album = albums.find((a) => a.id === albumId);
    if (!album) return;

    onChange({
      ...data,
      album_id: album.id,
      title: data.title || album.title,
      images: album.images.map((img) => ({
        url: img.url,
        alt: img.caption || album.title,
        caption: img.caption,
      })),
    });
  };

  const addImage = () => {
    onChange({ ...data, images: [...data.images, { url: "", alt: "" }] });
  };

  const removeImage = (index: number) => {
    const newImages = [...data.images];
    newImages.splice(index, 1);
    onChange({ ...data, images: newImages });
  };

  const moveImage = (index: number, direction: "up" | "down") => {
    const newImages = [...data.images];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newImages.length) return;
    const temp = newImages[index];
    newImages[index] = newImages[targetIdx];
    newImages[targetIdx] = temp;
    onChange({ ...data, images: newImages });
  };

  const updateImage = (index: number, field: "url" | "alt" | "caption", value: string) => {
    const newImages = [...data.images];
    newImages[index] = { ...newImages[index], [field]: value };
    onChange({ ...data, images: newImages });
  };

  const openPickerFor = (index: number) => {
    setActiveImageIndex(index);
    setIsPickerOpen(true);
  };

  const handleMediaSelect = (url: string) => {
    if (activeImageIndex !== null) {
      updateImage(activeImageIndex, "url", url);
    } else {
      onChange({ ...data, images: [...data.images, { url, alt: "" }] });
    }
  };

  return (
    <div className="space-y-5">
      {/* Source mode selector tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="album" className="gap-2 text-xs">
            <Images className="h-4 w-4 text-accent" />
            Umetni Foto Album (CMS)
          </TabsTrigger>
          <TabsTrigger value="custom" className="gap-2 text-xs">
            <LayoutGrid className="h-4 w-4" />
            Ručni unos fotografija
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Select created Album from Gallery CMS */}
        <TabsContent value="album" className="space-y-4 pt-3">
          <div className="space-y-2">
            <Label htmlFor="albumSelect">Izaberite Foto Album sa sajta</Label>
            <Select 
              value={data.album_id || ""} 
              onValueChange={handleSelectAlbum}
            >
              <SelectTrigger id="albumSelect" className="bg-background">
                <SelectValue placeholder="-- Izaberite album iz Galerije --" />
              </SelectTrigger>
              <SelectContent>
                {albums.map((album) => (
                  <SelectItem key={album.id} value={album.id}>
                    📁 {album.title} ({album.images.length} slika - {album.category})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">
              Biranjem albuma, sve fotografije se automatski sinhronizuju iz sekcije Galerija.
            </p>
          </div>

          {selectedAlbum && (
            <div className="rounded-xl border bg-muted/30 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm flex items-center gap-1.5">
                    <span>{selectedAlbum.title}</span>
                    <Badge variant="outline" className="text-[10px]">{selectedAlbum.category}</Badge>
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {selectedAlbum.images.length} fotografija • {selectedAlbum.date}
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-7">
                  <Link to="/admin/gallery/$id" params={{ id: selectedAlbum.id }} target="_blank">
                    Uredi Album <ExternalLink className="h-3 w-3" />
                  </Link>
                </Button>
              </div>

              {/* Album photos preview */}
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
                {selectedAlbum.images.slice(0, 6).map((img, i) => (
                  <div key={img.id || i} className="aspect-video rounded-lg overflow-hidden border bg-muted relative">
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
                {selectedAlbum.images.length > 6 && (
                  <div className="aspect-video rounded-lg border bg-muted/80 flex items-center justify-center text-xs font-semibold text-muted-foreground">
                    +{selectedAlbum.images.length - 6} slika
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Layout Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
            <div className="space-y-2">
              <Label>Stil prikaza (Layout)</Label>
              <Select 
                value={data.layout || "grid"} 
                onValueChange={(val: any) => onChange({ ...data, layout: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grid">🖼️ Mreža slika (Grid)</SelectItem>
                  <SelectItem value="carousel">🎠 Karusel / Slajder (Carousel)</SelectItem>
                  <SelectItem value="featured">⭐ Istaknuta slika + minijature</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Broj kolona u mreži</Label>
              <Select 
                value={String(data.columns || 3)} 
                onValueChange={(val) => onChange({ ...data, columns: Number(val) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 kolone</SelectItem>
                  <SelectItem value="3">3 kolone (Preporučeno)</SelectItem>
                  <SelectItem value="4">4 kolone</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <div className="flex items-center space-x-2">
              <Switch 
                id="showTitle" 
                checked={data.show_title !== false} 
                onCheckedChange={(checked) => onChange({ ...data, show_title: checked })}
              />
              <Label htmlFor="showTitle" className="text-xs font-normal cursor-pointer">
                Prikaži naslov galerije
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch 
                id="showCaptions" 
                checked={data.show_captions !== false} 
                onCheckedChange={(checked) => onChange({ ...data, show_captions: checked })}
              />
              <Label htmlFor="showCaptions" className="text-xs font-normal cursor-pointer">
                Prikaži opise fotografija
              </Label>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Custom loose images */}
        <TabsContent value="custom" className="space-y-4 pt-3">
          <div className="flex items-center justify-between">
            <Label>Fotografije ({data.images.length})</Label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => { setActiveImageIndex(null); setIsPickerOpen(true); }}>
                <FolderOpen className="h-4 w-4 mr-2" /> Dodaj iz Medija
              </Button>
              <Button type="button" variant="default" size="sm" onClick={addImage}>
                <Plus className="h-4 w-4 mr-2" /> Prazna slika
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {data.images.map((img, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-3 p-3 border rounded-lg bg-card relative">
                <div className="flex items-center gap-1 sm:flex-col sm:justify-center pr-2 sm:border-r">
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6" disabled={index === 0} onClick={() => moveImage(index, "up")}>
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeImage(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6" disabled={index === data.images.length - 1} onClick={() => moveImage(index, "down")}>
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex-1 space-y-3">
                  {img.url && (
                    <div className="w-full h-32 bg-muted rounded-md overflow-hidden relative border">
                      <img src={img.url} className="w-full h-full object-cover" alt="preview" />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Input 
                      placeholder="URL slike" 
                      value={img.url} 
                      onChange={(e) => updateImage(index, "url", e.target.value)}
                    />
                    <Button type="button" variant="outline" onClick={() => openPickerFor(index)}>
                      <FolderOpen className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input 
                    placeholder="Opis slike / Legenda" 
                    value={img.caption || img.alt || ""} 
                    onChange={(e) => updateImage(index, "caption", e.target.value)}
                  />
                </div>
              </div>
            ))}

            {data.images.length === 0 && (
              <div className="p-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                Galerija je prazna. Dodajte prvu sliku ili pređite na tab "Umetni Foto Album".
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <MediaPickerModal 
        open={isPickerOpen} 
        onOpenChange={setIsPickerOpen} 
        onSelect={handleMediaSelect} 
        title="Izaberi sliku za galeriju" 
      />
    </div>
  );
}

// 6. The Registry Mapping
export const blockRegistry = {
  hero: {
    label: "Hero Sekcija",
    description: "Veliki vizual sa naslovom i pozivom na akciju",
    Editor: HeroBlockEditor,
  },
  richText: {
    label: "Tekst (Rich Text)",
    description: "Standardni blok za tekst",
    Editor: RichTextBlockEditor,
  },
  image: {
    label: "Slika",
    description: "Prikaz jedne slike",
    Editor: ImageBlockEditor,
  },
  gallery: {
    label: "Galerija slika",
    description: "Karusel ili mreža sa više slika",
    Editor: GalleryBlockEditor,
  }
} as const;

export type BlockType = keyof typeof blockRegistry;
