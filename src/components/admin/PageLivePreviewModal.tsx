import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { AnyBlockType } from "@/lib/cms/blocks";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { getFullMediaUrl } from "@/lib/api/storage";

interface PageLivePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  blocks: AnyBlockType[];
  type?: "page" | "news";
  metadata?: {
    excerpt?: string;
    date?: string;
    imageUrl?: string;
    category?: string;
  };
}

type DeviceMode = "desktop" | "tablet" | "mobile";

export function PageLivePreviewModal({
  open,
  onOpenChange,
  title,
  blocks,
  type = "page",
  metadata
}: PageLivePreviewModalProps) {
  const [device, setDevice] = useState<DeviceMode>("desktop");

  const widthClass =
    device === "mobile"
      ? "max-w-[400px]"
      : device === "tablet"
      ? "max-w-[768px]"
      : "max-w-[1200px]";

  // Render a block dynamically
  const renderBlock = (block: AnyBlockType, index: number) => {
    switch (block.type) {
      case "hero":
        return (
          <PageHero
            key={index}
            label={block.subtitle || "Stranica"}
            title={block.title}
            description={block.cta_label ? `Akcija: ${block.cta_label}` : undefined}
            image={block.image_url ? getFullMediaUrl(block.image_url) : undefined}
            crumbs={[]} // Hiding crumbs in simple block view
          />
        );
      
      case "richText":
        return (
          <div key={index} className="py-2 px-4 md:px-8 max-w-4xl mx-auto w-full">
            <div 
              className="prose prose-slate max-w-none dark:prose-invert prose-p:leading-relaxed prose-p:mb-4 text-base md:text-lg text-foreground/80"
              dangerouslySetInnerHTML={{ __html: block.content }}
            />
          </div>
        );

      case "image":
        return (
          <Section key={index} className="py-6">
            <figure className="w-full rounded-2xl overflow-hidden border shadow-sm">
              <img 
                src={getFullMediaUrl(block.image_url)} 
                alt={block.alt_text || "Slika"} 
                className="w-full h-auto object-cover max-h-[60vh]"
              />
              {block.caption && (
                <figcaption className="p-4 text-center text-sm text-muted-foreground bg-muted/30">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          </Section>
        );

      case "gallery": {
        const gallery = block as any;
        const layout = gallery.layout || "grid";
        const cols = gallery.columns || 3;
        const gridColsClass =
          cols === 2
            ? "grid-cols-1 sm:grid-cols-2"
            : cols === 4
            ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-3";

        return (
          <Section key={index} className="py-6">
            <div className="space-y-4 rounded-2xl border bg-card/50 p-6 shadow-sm">
              {gallery.show_title !== false && gallery.title && (
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="text-xl font-display font-bold">
                    📷 {gallery.title}
                  </h3>
                  <Badge variant="secondary" className="text-xs">
                    {gallery.images?.length || 0} fotografija
                  </Badge>
                </div>
              )}

              {layout === "featured" && gallery.images && gallery.images.length > 0 ? (
                <div className="space-y-3">
                  <div className="aspect-[21/9] rounded-xl overflow-hidden bg-muted border">
                    <img 
                      src={getFullMediaUrl(gallery.images[0].url)} 
                      alt="" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {gallery.images.length > 1 && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {gallery.images.slice(1).map((img: any, i: number) => (
                        <div key={i} className="aspect-video rounded-lg overflow-hidden border bg-muted">
                          <img src={getFullMediaUrl(img.url)} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className={`grid ${gridColsClass} gap-3 sm:gap-4`}>
                  {gallery.images?.map((img: any, i: number) => (
                    <div key={i} className="aspect-video rounded-xl overflow-hidden border shadow-sm relative group bg-muted">
                      <img 
                        src={getFullMediaUrl(img.url)} 
                        alt={img.alt || `Galerija slika ${i+1}`} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      {gallery.show_captions !== false && img.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                          {img.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {(!gallery.images || gallery.images.length === 0) && (
                <div className="p-12 text-center text-muted-foreground bg-muted/20 border-2 border-dashed rounded-xl">
                  Galerija nema unetih slika.
                </div>
              )}
            </div>
          </Section>
        );
      }

      default:
        return (
          <Section key={index} className="py-4">
            <div className="p-4 bg-destructive/10 text-destructive rounded-lg font-mono text-sm border border-destructive/20">
              Nepoznat tip bloka: {(block as any).type}
            </div>
          </Section>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] h-[92vh] flex flex-col p-0 gap-0 overflow-hidden bg-background">
        {/* Header bar */}
        <DialogHeader className="px-6 py-3 border-b bg-muted/30 flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            <span>Pretprikaz: {title || "Stranica"}</span>
            <Badge variant="outline" className="text-xs">
              Simulacija
            </Badge>
          </DialogTitle>

          {/* Device viewport switcher */}
          <div className="flex items-center gap-1 bg-muted p-1 rounded-lg border">
            <Button
              variant={device === "desktop" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("desktop")}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </Button>
            <Button
              variant={device === "tablet" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("tablet")}
            >
              <Tablet className="h-3.5 w-3.5" />
              Tablet
            </Button>
            <Button
              variant={device === "mobile" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("mobile")}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobilni
            </Button>
          </div>
        </DialogHeader>

        {/* Viewport frame container */}
        <div className="flex-1 bg-muted/20 overflow-y-auto p-0 sm:p-4 flex justify-center items-start transition-all">
          <div
            className={`vb-canvas-light w-full sm:border sm:rounded-xl shadow-2xl overflow-hidden my-auto transition-all min-h-full sm:min-h-0 ${widthClass}`}
          >
            {type === "news" && (
              <div className="bg-primary/5 pb-10 border-b">
                {metadata?.imageUrl && (
                  <div className="w-full h-[40vh] md:h-[50vh] relative">
                    <img 
                      src={getFullMediaUrl(metadata.imageUrl)} 
                      className="w-full h-full object-cover" 
                      alt={title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                  </div>
                )}
                <div className={`max-w-4xl mx-auto px-4 md:px-8 ${metadata?.imageUrl ? '-mt-24 relative z-10' : 'pt-16'}`}>
                  {metadata?.category && (
                    <Badge className="mb-4 bg-primary text-primary-foreground">{metadata.category}</Badge>
                  )}
                  <h1 className="text-3xl md:text-5xl font-display font-bold tracking-tight text-foreground mb-4">
                    {title}
                  </h1>
                  {metadata?.date && (
                    <div className="text-sm text-muted-foreground font-medium mb-6">
                      {new Date(metadata.date).toLocaleDateString('sr-RS')}
                    </div>
                  )}
                  {metadata?.excerpt && (
                    <p className="text-lg md:text-xl text-foreground/70 font-medium leading-relaxed border-l-4 border-primary pl-4">
                      {metadata.excerpt}
                    </p>
                  )}
                </div>
              </div>
            )}

            {blocks.length > 0 ? (
              <div className={`pb-20 ${type === "news" ? 'pt-10' : ''}`}>
                {blocks.map((block, index) => renderBlock(block, index))}
              </div>
            ) : (
              <div className="py-32 text-center flex flex-col items-center justify-center text-muted-foreground gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <Monitor className="h-8 w-8 opacity-50" />
                </div>
                <p>Ova stranica trenutno nema nijedan blok sadržaja.</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
