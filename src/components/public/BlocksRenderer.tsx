import { useEffect, useRef, useState } from "react";
import { AnyBlockType, GalleryBlockType } from "@/lib/cms/blocks";
import { AnyVisualBlock, isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import { VisualCanvasRenderer } from "@/components/admin/visual-builder/VisualCanvasRenderer";
import { PageHero } from "@/components/layout/PageHero";
import { getFullMediaUrl, getOptimizedMediaUrl } from "@/lib/api/storage";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ImageOff, Images, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GalleryImageItem {
  url: string;
  alt?: string;
  caption?: string;
}

interface BlocksRendererProps {
  blocks: AnyBlockType[] | AnyVisualBlock[] | any[];
}

const INITIAL_GALLERY_BATCH = 12;
const GALLERY_BATCH_STEP = 12;

function ProgressiveGalleryImage({
  src,
  fallbackSrc,
  alt,
  className,
  eager = false,
  hiddenInitially = false,
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  hiddenInitially?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setCurrentSrc(src);
    setFailed(false);
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    if (el.complete) {
      if (el.naturalWidth > 0) {
        setLoaded(true);
      } else if (fallbackSrc && currentSrc !== fallbackSrc) {
        setCurrentSrc(fallbackSrc);
      } else {
        setLoaded(true);
        setFailed(true);
      }
    }
  }, [currentSrc, fallbackSrc]);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-muted text-muted-foreground">
        <ImageOff className="h-5 w-5 opacity-50" aria-hidden />
        <span className="text-[11px]">Slika nije dostupna</span>
      </div>
    );
  }

  return (
    <>
      {!loaded && (
        <div
          aria-hidden
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-muted via-muted/70 to-muted/40"
        />
      )}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        loading={eager ? undefined : "lazy"}
        decoding="async"
        fetchPriority={hiddenInitially ? "low" : undefined}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
            return;
          }
          setLoaded(true);
          setFailed(true);
        }}
        className={`${className || ""} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

function GalleryBlock({
  gallery,
  onOpenLightbox,
}: {
  gallery: GalleryBlockType;
  onOpenLightbox: (index: number) => void;
}) {
  const layout = gallery.layout || "grid";
  const cols = gallery.columns || 3;
  const total = gallery.images.length;
  const [visibleCount, setVisibleCount] = useState(
    layout === "grid" ? Math.min(INITIAL_GALLERY_BATCH, total) : total
  );

  const visibleImages =
    layout === "grid" ? gallery.images.slice(0, visibleCount) : gallery.images;
  const remaining = Math.max(0, total - visibleImages.length);

  const gridColsClass =
    cols === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : cols === 4
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
      : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className="my-8 space-y-4 rounded-2xl border bg-card/50 p-4 sm:p-6 shadow-sm">
      {gallery.show_title !== false && gallery.title && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <h2 className="text-h3 flex items-center gap-2">
            <Images className="h-5 w-5 text-accent" aria-hidden />
            {gallery.title}
          </h2>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {layout === "grid" && remaining > 0
              ? `${visibleImages.length} / ${total} fotografija`
              : `${total} fotografija`}
          </Badge>
        </div>
      )}

      {/* Layout 1: Grid with progressive batching + lazy loading */}
      {layout === "grid" && (
        <>
          <div className={`grid ${gridColsClass} gap-3 sm:gap-4`}>
            {visibleImages.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                onClick={() => onOpenLightbox(i)}
                aria-label={
                  img.alt || img.caption || `Otvori fotografiju ${i + 1} od ${total}`
                }
                style={
                  i >= 6
                    ? {
                        contentVisibility: "auto",
                        containIntrinsicSize: "auto none auto 180px",
                      }
                    : undefined
                }
                className="group relative aspect-video w-full rounded-xl overflow-hidden bg-muted border text-left cursor-pointer hover:border-accent hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ProgressiveGalleryImage
                  src={getOptimizedMediaUrl(img.url, { width: 640, height: 360 })}
                  fallbackSrc={getFullMediaUrl(img.url)}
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
                    Uvećaj
                  </span>
                </div>
              </button>
            ))}
          </div>

          {remaining > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setVisibleCount((prev) => Math.min(total, prev + GALLERY_BATCH_STEP))
                }
                className="gap-2"
              >
                <Images className="h-4 w-4 text-accent" aria-hidden />
                Prikaži još ({Math.min(GALLERY_BATCH_STEP, remaining)} od preostalih {remaining})
              </Button>
              {remaining > GALLERY_BATCH_STEP && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setVisibleCount(total)}
                  className="text-muted-foreground"
                >
                  Prikaži sve ({total})
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {/* Layout 2: Featured (Main large picture + thumbnails below) */}
      {layout === "featured" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onOpenLightbox(0)}
            aria-label={gallery.images[0].alt || "Otvori glavnu fotografiju"}
            className="group relative aspect-[21/9] sm:aspect-[16/7] w-full rounded-xl overflow-hidden bg-muted border text-left cursor-pointer hover:border-accent shadow-sm"
          >
            <ProgressiveGalleryImage
              src={getOptimizedMediaUrl(gallery.images[0].url, { width: 1280, height: 720 })}
              fallbackSrc={getFullMediaUrl(gallery.images[0].url)}
              alt={gallery.images[0].alt || "Glavna fotografija"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {gallery.images[0].caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white p-4 text-sm font-medium">
                {gallery.images[0].caption}
              </div>
            )}
          </button>

          {total > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {gallery.images.slice(1).map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  onClick={() => onOpenLightbox(i + 1)}
                  aria-label={img.alt || `Minijatura ${i + 2}`}
                  className="aspect-video w-full rounded-lg overflow-hidden border bg-muted cursor-pointer hover:opacity-80 transition-opacity relative group"
                >
                  <ProgressiveGalleryImage
                    src={getOptimizedMediaUrl(img.url, { width: 360, height: 202 })}
                    fallbackSrc={getFullMediaUrl(img.url)}
                    alt={img.alt || `Minijatura ${i + 2}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout 3: Carousel / Slider (Horizontal Scroll) */}
      {layout === "carousel" && (
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin">
          {gallery.images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => onOpenLightbox(i)}
              aria-label={img.alt || `Slika ${i + 1}`}
              className="snap-start shrink-0 w-72 sm:w-80 aspect-video rounded-xl overflow-hidden border bg-muted text-left cursor-pointer hover:border-accent hover:shadow-md transition-all relative group"
            >
              <ProgressiveGalleryImage
                src={getOptimizedMediaUrl(img.url, { width: 640, height: 360 })}
                fallbackSrc={getFullMediaUrl(img.url)}
                alt={img.alt || `Slika ${i + 1}`}
                hiddenInitially={i >= 3}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {gallery.show_captions !== false && img.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                  {img.caption}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function BlocksRenderer({ blocks }: BlocksRendererProps) {
  const [activeLightbox, setActiveLightbox] = useState<{
    images: GalleryImageItem[];
    index: number;
    title?: string;
  } | null>(null);
  const [lightboxLoaded, setLightboxLoaded] = useState(false);
  const lightboxImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!activeLightbox) return;
    const el = lightboxImgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLightboxLoaded(true);
    }
  }, [activeLightbox?.index, activeLightbox?.images]);

  const handleNextPhoto = () => {
    if (!activeLightbox) return;
    setLightboxLoaded(false);
    setActiveLightbox((prev) =>
      prev ? { ...prev, index: (prev.index + 1) % prev.images.length } : null
    );
  };

  const handlePrevPhoto = () => {
    if (!activeLightbox) return;
    setLightboxLoaded(false);
    setActiveLightbox((prev) =>
      prev
        ? {
            ...prev,
            index: prev.index === 0 ? prev.images.length - 1 : prev.index - 1,
          }
        : null
    );
  };

  // Keyboard navigation + adjacent image preloading while Lightbox is open
  useEffect(() => {
    if (!activeLightbox || activeLightbox.images.length === 0) return;

    const total = activeLightbox.images.length;
    if (total > 1) {
      const nextIdx = (activeLightbox.index + 1) % total;
      const prevIdx = activeLightbox.index === 0 ? total - 1 : activeLightbox.index - 1;
      for (const idx of [nextIdx, prevIdx]) {
        const pre = new Image();
        pre.src = getOptimizedMediaUrl(activeLightbox.images[idx].url, {
          width: 1600,
          height: 1200,
          quality: 84,
        });
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextPhoto();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevPhoto();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeLightbox]);

  if (!blocks || blocks.length === 0) {
    return null;
  }

  // Render pages created or edited with the Elementor-style Visual Page Builder
  if (isVisualBlocksArray(blocks)) {
    return (
      <VisualCanvasRenderer
        blocks={blocks}
        selectedBlockId={null}
        onSelectBlock={() => {}}
        onMoveBlock={() => {}}
        onDuplicateBlock={() => {}}
        onDeleteBlock={() => {}}
        onAddBlockAtIndex={() => {}}
        isLivePreview={true}
      />
    );
  }

  const legacyBlocks = blocks as AnyBlockType[];

  return (
    <div className="flex flex-col gap-6 w-full">
      {legacyBlocks.map((block, index) => {
        switch (block.type) {
          case "hero":
            return (
              <PageHero
                key={index}
                as="h2"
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
                <div className="rich-text">
                  {block.content.includes("<") ? (
                    <div dangerouslySetInnerHTML={{ __html: block.content }} />
                  ) : (
                    block.content.split("\n").map((paragraph, i) =>
                      paragraph.trim() ? <p key={i}>{paragraph}</p> : null
                    )
                  )}
                </div>
              </div>
            );

          case "image":
            return (
              <figure key={index} className="w-full rounded-2xl overflow-hidden border shadow-sm my-6 bg-muted relative">
                <img
                  src={getOptimizedMediaUrl(block.image_url, { width: 1280 })}
                  alt={block.alt_text || "Slika"}
                  loading="lazy"
                  decoding="async"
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

            return (
              <GalleryBlock
                key={index}
                gallery={gallery}
                onOpenLightbox={(i) => {
                  setLightboxLoaded(false);
                  setActiveLightbox({
                    images: gallery.images,
                    index: i,
                    title: gallery.title,
                  });
                }}
              />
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
          <DialogTitle className="sr-only">
            {activeLightbox?.title || "Pregled fotografije"}
          </DialogTitle>
          {activeLightbox && activeLightbox.images[activeLightbox.index] && (
            <div className="relative flex flex-col items-center">
              <div className="relative min-h-[240px] max-h-[75vh] w-full flex items-center justify-center overflow-hidden">
                {!lightboxLoaded && (
                  <Loader2
                    className="absolute h-8 w-8 animate-spin text-white/70"
                    aria-label="Učitavanje slike"
                  />
                )}
                <img
                  ref={lightboxImgRef}
                  src={getOptimizedMediaUrl(activeLightbox.images[activeLightbox.index].url, {
                    width: 1600,
                    height: 1200,
                    quality: 84,
                  })}
                  alt={
                    activeLightbox.images[activeLightbox.index].alt ||
                    activeLightbox.images[activeLightbox.index].caption ||
                    "Slika"
                  }
                  decoding="async"
                  onLoad={() => setLightboxLoaded(true)}
                  onError={(e) => {
                    const fallback = getFullMediaUrl(
                      activeLightbox.images[activeLightbox.index].url
                    );
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                      return;
                    }
                    setLightboxLoaded(true);
                  }}
                  className={`max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl transition-opacity duration-200 ${
                    lightboxLoaded ? "opacity-100" : "opacity-0"
                  }`}
                />

                {activeLightbox.images.length > 1 && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Prethodna fotografija"
                      onClick={handlePrevPhoto}
                      className="absolute left-2 text-white hover:bg-white/20 rounded-full h-10 w-10"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Sledeća fotografija"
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
                <p className="text-xs text-white/60 tabular-nums">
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
