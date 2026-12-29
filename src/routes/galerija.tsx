import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Images, X, ChevronLeft, ChevronRight, Calendar, Tag } from "lucide-react";
import { getGalleryAlbums, GalleryAlbum, GalleryImage } from "@/lib/api/gallery";
import { getFullMediaUrl, getOptimizedMediaUrl } from "@/lib/api/storage";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

export const Route = createFileRoute("/galerija")({
  loader: async () => {
    const [albums, page] = await Promise.all([
      getGalleryAlbums(true),
      getPageBySlug("galerija", "sr-Latn"),
    ]);
    return { albums, page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || "Foto i video galerija — Šumadija sajam";
    const desc = loaderData?.page?.translation?.seo_metadata?.description || "Pogledajte kako je to izgledalo na našim prethodnim manifestacijama. Arhiva fotografija sa održanih sajmova.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: GalleryPage,
});

const MODAL_BATCH_STEP = 24;

function GalleryPage() {
  const { albums, page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Galerija Slika";
  const pageDesc = translation?.seo_metadata?.description || "Pogledajte kako je to izgledalo na našim prethodnim manifestacijama. Arhiva fotografija sa održanih sajmova.";
  const blocks = translation?.blocks || [];

  const [selectedAlbum, setSelectedAlbum] = useState<GalleryAlbum | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [modalVisibleCount, setModalVisibleCount] = useState<number>(MODAL_BATCH_STEP);

  const categories = Array.from(new Set(albums.map((a) => a.category).filter(Boolean)));

  const filteredAlbums = selectedCategory === "ALL" 
    ? albums 
    : albums.filter((a) => a.category === selectedCategory);

  const activeImage: GalleryImage | null = 
    selectedAlbum && activePhotoIndex !== null && selectedAlbum.images[activePhotoIndex]
      ? selectedAlbum.images[activePhotoIndex]
      : null;

  const handleNextPhoto = () => {
    if (!selectedAlbum || activePhotoIndex === null) return;
    setActivePhotoIndex((prev) => 
      prev !== null && prev < selectedAlbum.images.length - 1 ? prev + 1 : 0
    );
  };

  const handlePrevPhoto = () => {
    if (!selectedAlbum || activePhotoIndex === null) return;
    setActivePhotoIndex((prev) => 
      prev !== null && prev > 0 ? prev - 1 : selectedAlbum.images.length - 1
    );
  };

  useEffect(() => {
    if (!selectedAlbum || activePhotoIndex === null || selectedAlbum.images.length === 0) return;
    const total = selectedAlbum.images.length;
    if (total > 1) {
      for (const idx of [
        (activePhotoIndex + 1) % total,
        activePhotoIndex === 0 ? total - 1 : activePhotoIndex - 1,
      ]) {
        const pre = new Image();
        pre.src = getOptimizedMediaUrl(selectedAlbum.images[idx].url, {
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
  }, [selectedAlbum, activePhotoIndex]);

  return (
    <>
      <PageHero
        label="Multimedija"
        title={pageTitle}
        description={pageDesc}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Galerija" },
        ]}
      />

      {isVisualBlocksArray(blocks) ? (
        <BlocksRenderer blocks={blocks} />
      ) : blocks.length > 2 ? (
        <Section tone="surface" className="border-b">
          <div className="max-w-5xl mx-auto">
            <BlocksRenderer blocks={blocks} />
          </div>
        </Section>
      ) : null}
      <Section className="bg-background">
        {/* Category Filters */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-8 justify-center">
            <Button
              size="sm"
              variant={selectedCategory === "ALL" ? "default" : "outline"}
              onClick={() => setSelectedCategory("ALL")}
              className="rounded-full text-xs"
            >
              Sve galerije ({albums.length})
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={selectedCategory === cat ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat)}
                className="rounded-full text-xs"
              >
                {cat} ({albums.filter((a) => a.category === cat).length})
              </Button>
            ))}
          </div>
        )}

        {filteredAlbums.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Images className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-medium">Trenutno nema objavljenih albuma u ovoj kategoriji.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAlbums.map((album) => {
              const photoCount = album.images?.length || 0;
              const cover = album.coverImage || (album.images?.[0]?.url || "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop");

              return (
                <div 
                  key={album.id} 
                  onClick={() => {
                    setSelectedAlbum(album);
                    setActivePhotoIndex(null);
                    setModalVisibleCount(MODAL_BATCH_STEP);
                  }}
                  className="group block cursor-pointer bg-card border rounded-2xl overflow-hidden hover:border-accent hover:shadow-lg transition-all"
                >
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <img 
                      src={getOptimizedMediaUrl(cover, { width: 640, height: 360 })} 
                      alt={album.title} 
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const fallback = getFullMediaUrl(cover);
                        if (fallback && e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-background/90 text-foreground backdrop-blur-xs font-normal text-[11px]">
                        {album.category}
                      </Badge>
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-background/90 text-foreground px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 shadow-sm">
                        <Images className="h-4 w-4" /> Pregledaj {photoCount} slika
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h2 className="text-h4 leading-tight group-hover:text-accent transition-colors">
                      {album.title}
                    </h2>
                    <div className="flex items-center justify-between text-muted-foreground text-xs mt-2.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {album.date}
                      </span>
                      <span>{photoCount} fotografija</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {/* Album Photos Modal */}
      <Dialog open={!!selectedAlbum} onOpenChange={(open) => !open && setSelectedAlbum(null)}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
          {selectedAlbum && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{selectedAlbum.category}</Badge>
                  <span className="text-xs text-muted-foreground">• {selectedAlbum.date}</span>
                </div>
                <DialogTitle className="text-h2 pt-1">
                  {selectedAlbum.title}
                </DialogTitle>
                {selectedAlbum.description && (
                  <p className="text-muted-foreground text-sm leading-relaxed pt-2">
                    {selectedAlbum.description}
                  </p>
                )}
              </DialogHeader>

              {/* Photos Grid */}
              {selectedAlbum.images.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                  <Images className="h-10 w-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">U ovom albumu još nema fotografija.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-2">
                    {selectedAlbum.images.slice(0, modalVisibleCount).map((img, index) => (
                      <button
                        key={img.id || index}
                        type="button"
                        onClick={() => setActivePhotoIndex(index)}
                        aria-label={img.caption || `Otvori sliku ${index + 1}`}
                        className="group relative aspect-video w-full rounded-xl overflow-hidden bg-muted cursor-pointer hover:shadow-md transition-all text-left"
                      >
                        <img
                          src={getOptimizedMediaUrl(img.url, { width: 640, height: 360 })}
                          alt={img.caption || `Slika ${index + 1}`}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            const fallback = getFullMediaUrl(img.url);
                            if (fallback && e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {img.caption && (
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white text-xs p-2.5 truncate">
                            {img.caption}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedAlbum.images.length > modalVisibleCount && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setModalVisibleCount((prev) =>
                            Math.min(selectedAlbum.images.length, prev + MODAL_BATCH_STEP)
                          )
                        }
                      >
                        Prikaži još ({Math.min(MODAL_BATCH_STEP, selectedAlbum.images.length - modalVisibleCount)} od preostalih {selectedAlbum.images.length - modalVisibleCount})
                      </Button>
                      {selectedAlbum.images.length - modalVisibleCount > MODAL_BATCH_STEP && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-muted-foreground"
                          onClick={() => setModalVisibleCount(selectedAlbum.images.length)}
                        >
                          Prikaži sve ({selectedAlbum.images.length})
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Fullscreen Lightbox Modal for individual photo */}
      <Dialog 
        open={activePhotoIndex !== null} 
        onOpenChange={(open) => !open && setActivePhotoIndex(null)}
      >
        <DialogContent className="max-w-6xl p-2 bg-black/95 border-neutral-800 text-white flex flex-col justify-center">
          {activeImage && (
            <div className="relative flex flex-col items-center">
              <div className="relative max-h-[75vh] w-full flex items-center justify-center overflow-hidden">
                <img
                  src={getOptimizedMediaUrl(activeImage.url, { width: 1600, height: 1200, quality: 84 })}
                  alt={activeImage.caption || "Galerija fotografija"}
                  decoding="async"
                  onError={(e) => {
                    const fallback = getFullMediaUrl(activeImage.url);
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
                />

                {/* Left/Right Navigation Buttons */}
                {selectedAlbum && selectedAlbum.images.length > 1 && (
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

              {/* Caption and index bar */}
              <div className="w-full p-4 text-center space-y-1">
                {activeImage.caption && (
                  <p className="text-sm font-medium text-white/90">{activeImage.caption}</p>
                )}
                {selectedAlbum && (
                  <p className="text-xs text-white/60 tabular-nums">
                    {activePhotoIndex! + 1} / {selectedAlbum.images.length}
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
