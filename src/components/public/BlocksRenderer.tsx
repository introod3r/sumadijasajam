import { useState } from "react";
import { AnyBlockType, GalleryBlockType } from "@/lib/cms/blocks";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { getFullMediaUrl } from "@/lib/api/storage";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Images, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BlocksRendererProps {
  blocks: AnyBlockType[];
}

export function BlocksRenderer({ blocks }: BlocksRendererProps) {
  const [activeLightbox, setActiveLightbox] = useState<{
    images: { url: string; alt?: string; caption?: string }[];
    index: number;
    title?: string;
  } | null>(null);

  if (!blocks || blocks.length === 0) {
    return null;
  }

  const handleNextPhoto = () => {
    if (!activeLightbox) return;
    setActiveLightbox((prev) =>
      prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
    );
  };

  const handlePrevPhoto = () => {
    if (!activeLightbox) return;
    setActiveLightbox((prev) =>
      prev
        ? {
            ...prev,
            index: prev.index === 0 ? prev.images.length - 1 : prev.index - 1,
          }
        : null
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "hero":
            return (
              <PageHero
                key={index}
                label={block.subtitle || "Šumadija sajam"}
                title={block.title}
                description={block.cta_label ? `Akcija: ${block.cta_label}` : undefined}
                image={block.image_url ? getFullMediaUrl(block.image_url) : undefined}
                crumbs={[]}
              />
            );

          case "richText":
            return (
              <div key={index} className="w-full">
                <div className="prose prose-slate max-w-none dark:prose-invert prose-p:leading-relaxed text-base md:text-lg text-foreground/80">
                  {block.content.includes("<") ? (
                    <div dangerouslySetInnerHTML={{ __html: block.content }} />
                  ) : (
                    block.content.split("\n").map((paragraph, i) =>
                      paragraph.trim() ? <p key={i}>{paragraph}</p> : <br key={i} />
                    )
                  )}
                </div>
              </div>
            );

          case "image":
            return (
              <figure key={index} className="w-full rounded-2xl overflow-hidden border shadow-sm my-6">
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
            );

          case "gallery": {
            const gallery = block as GalleryBlockType;
            if (!gallery.images || gallery.images.length === 0) return null;

            const layout = gallery.layout || "grid";
            const cols = gallery.columns || 3;
            const gridColsClass =
              cols === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : cols === 4
                ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                : "grid-cols-2 sm:grid-cols-3";

            return (
              <div key={index} className="my-8 space-y-4 rounded-2xl border bg-card/50 p-6 shadow-sm">
                {gallery.show_title !== false && gallery.title && (
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="text-xl font-display font-bold flex items-center gap-2">
                      <Images className="h-5 w-5 text-accent" />
                      {gallery.title}
                    </h3>
                    <Badge variant="secondary" className="text-xs">
                      {gallery.images.length} fotografija
                    </Badge>
                  </div>
                )}

                {/* Layout 1: Grid */}
                {layout === "grid" && (
                  <div className={`grid ${gridColsClass} gap-3 sm:gap-4`}>
                    {gallery.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() =>
                          setActiveLightbox({
                            images: gallery.images,
                            index: i,
                            title: gallery.title,
                          })
                        }
                        className="group relative aspect-video rounded-xl overflow-hidden bg-muted border cursor-pointer hover:border-accent hover:shadow-md transition-all"
                      >
                        <img
                          src={getFullMediaUrl(img.url)}
                          alt={img.alt || `Galerija ${i + 1}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {gallery.show_captions !== false && img.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                            {img.caption}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="bg-background/90 text-foreground px-3 py-1 rounded-full text-xs font-medium shadow-sm">
                            Uvećaj 🔍
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Layout 2: Featured (Main large picture + thumbnails below) */}
                {layout === "featured" && (
                  <div className="space-y-3">
                    <div
                      onClick={() =>
                        setActiveLightbox({
                          images: gallery.images,
                          index: 0,
                          title: gallery.title,
                        })
                      }
                      className="group relative aspect-[21/9] sm:aspect-[16/7] rounded-xl overflow-hidden bg-muted border cursor-pointer hover:border-accent shadow-sm"
                    >
                      <img
                        src={getFullMediaUrl(gallery.images[0].url)}
                        alt={gallery.images[0].alt || "Glavna fotografija"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {gallery.images[0].caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white p-4 text-sm font-medium">
                          {gallery.images[0].caption}
                        </div>
                      )}
                    </div>

                    {gallery.images.length > 1 && (
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {gallery.images.slice(1).map((img, i) => (
                          <div
                            key={i}
                            onClick={() =>
                              setActiveLightbox({
                                images: gallery.images,
                                index: i + 1,
                                title: gallery.title,
                              })
                            }
                            className="aspect-video rounded-lg overflow-hidden border bg-muted cursor-pointer hover:opacity-80 transition-opacity relative group"
                          >
                            <img
                              src={getFullMediaUrl(img.url)}
                              alt={img.alt || `Minijatura ${i + 2}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Layout 3: Carousel / Slider (Horizontal Scroll) */}
                {layout === "carousel" && (
                  <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin">
                    {gallery.images.map((img, i) => (
                      <div
                        key={i}
                        onClick={() =>
                          setActiveLightbox({
                            images: gallery.images,
                            index: i,
                            title: gallery.title,
                          })
                        }
                        className="snap-start shrink-0 w-72 sm:w-80 aspect-video rounded-xl overflow-hidden border bg-muted cursor-pointer hover:border-accent hover:shadow-md transition-all relative group"
                      >
                        <img
                          src={getFullMediaUrl(img.url)}
                          alt={img.alt || `Slika ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
              </div>
            );
          }

          default:
            return null;
        }
      })}

      {/* Lightbox Dialog */}
      <Dialog
        open={activeLightbox !== null}
        onOpenChange={(open) => !open && setActiveLightbox(null)}
      >
        <DialogContent className="max-w-6xl p-2 bg-black/95 border-neutral-800 text-white flex flex-col justify-center">
          {activeLightbox && activeLightbox.images[activeLightbox.index] && (
            <div className="relative flex flex-col items-center">
              <div className="relative max-h-[75vh] w-full flex items-center justify-center overflow-hidden">
                <img
                  src={getFullMediaUrl(activeLightbox.images[activeLightbox.index].url)}
                  alt={
                    activeLightbox.images[activeLightbox.index].alt ||
                    activeLightbox.images[activeLightbox.index].caption ||
                    "Slika"
                  }
                  className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
                />

                {activeLightbox.images.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handlePrevPhoto}
                      className="absolute left-2 text-white hover:bg-white/20 rounded-full h-10 w-10"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleNextPhoto}
                      className="absolute right-2 text-white hover:bg-white/20 rounded-full h-10 w-10"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </Button>
                  </>
                )}
              </div>

              <div className="w-full p-4 text-center space-y-1">
                {activeLightbox.images[activeLightbox.index].caption && (
                  <p className="text-sm font-medium text-white/90">
                    {activeLightbox.images[activeLightbox.index].caption}
                  </p>
                )}
                <p className="text-xs text-white/60 font-mono">
                  {activeLightbox.index + 1} / {activeLightbox.images.length}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
