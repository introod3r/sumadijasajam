import React, { useState } from "react";
import {
  AnyVisualBlock,
  VisualBlockType,
  VISUAL_BLOCK_LABELS,
  HeroVisualBlock,
  HeadingVisualBlock,
  RichTextVisualBlock,
  FeaturesGridVisualBlock,
  CtaBannerVisualBlock,
  FaqAccordionVisualBlock,
  StatsCounterVisualBlock,
  ImageVisualBlock,
  GalleryVisualBlock,
  ContactCardVisualBlock,
  SpacerDividerVisualBlock,
} from "@/lib/cms/visualBlocks";
import {
  RenderTestimonialSlider,
  RenderPricingTable,
  RenderCountdownTimer,
  RenderTabsShowcase,
  RenderLogoCarousel,
  RenderTeamGrid,
  RenderBeforeAfter,
  RenderVideoEmbed,
  RenderTimeline,
  RenderMapEmbed,
} from "./VisualAddonRenderers";
import { getFullMediaUrl, getOptimizedMediaUrl } from "@/lib/api/storage";
import { Button } from "@/components/ui/button";
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Settings,
  Plus,
  Sparkles,
  Shield,
  Users,
  Building,
  Award,
  MapPin,
  Check,
  Calendar,
  ChevronDown,
  ArrowRight,
  Phone,
  Mail,
  Clock,
  GripVertical,
  Paintbrush,
  ClipboardPaste,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VisualCanvasRendererProps {
  blocks: AnyVisualBlock[];
  selectedBlockId: string | null;
  deviceMode?: "desktop" | "tablet" | "mobile";
  hasCopiedStyle?: boolean;
  onSelectBlock: (id: string) => void;
  onMoveBlock: (index: number, direction: "up" | "down") => void;
  onReorderBlock?: (fromIndex: number, toIndex: number) => void;
  onDuplicateBlock: (index: number) => void;
  onDeleteBlock: (index: number) => void;
  onAddBlockAtIndex: (index: number) => void;
  onDropNewWidget?: (type: VisualBlockType, atIndex: number) => void;
  onCopyStyle?: (block: AnyVisualBlock) => void;
  onPasteStyle?: (blockId: string) => void;
  isLivePreview?: boolean;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Building,
  Shield,
  Users,
  Award,
  Sparkles,
  MapPin,
  Check,
  Calendar,
};

function OptImg({
  src,
  alt,
  width = 1280,
  height,
  className,
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const optimized = getOptimizedMediaUrl(src, { width, ...(height ? { height } : {}) });
  const fallback = getFullMediaUrl(src);
  return (
    <img
      src={optimized || fallback}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={(e) => {
        if (fallback && e.currentTarget.src !== fallback) {
          e.currentTarget.src = fallback;
        }
      }}
      className={className}
    />
  );
}

export function VisualCanvasRenderer({
  blocks,
  selectedBlockId,
  deviceMode = "desktop",
  hasCopiedStyle = false,
  onSelectBlock,
  onMoveBlock,
  onReorderBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onAddBlockAtIndex,
  onDropNewWidget,
  onCopyStyle,
  onPasteStyle,
  isLivePreview = false,
}: VisualCanvasRendererProps) {
  const [dropSlot, setDropSlot] = useState<number | null>(null);
  const [dragBlockIdx, setDragBlockIdx] = useState<number | null>(null);

  const handleDragOverSlot = (e: React.DragEvent, slotIdx: number) => {
    if (isLivePreview) return;
    e.preventDefault();
    setDropSlot(slotIdx);
  };

  const handleDropOnSlot = (e: React.DragEvent, slotIdx: number) => {
    if (isLivePreview) return;
    e.preventDefault();
    const widgetType = e.dataTransfer.getData("application/x-visual-widget") as VisualBlockType;
    if (widgetType && onDropNewWidget) {
      onDropNewWidget(widgetType, slotIdx);
    } else if (dragBlockIdx !== null && onReorderBlock) {
      const target = dragBlockIdx < slotIdx ? slotIdx - 1 : slotIdx;
      if (target !== dragBlockIdx) {
        onReorderBlock(dragBlockIdx, target);
      }
    }
    setDropSlot(null);
    setDragBlockIdx(null);
  };

  if (blocks.length === 0) {
    return (
      <div
        onDragOver={(e) => handleDragOverSlot(e, 0)}
        onDragLeave={() => setDropSlot(null)}
        onDrop={(e) => handleDropOnSlot(e, 0)}
        className={cn(
          "flex flex-col items-center justify-center min-h-[420px] border-2 border-dashed rounded-2xl m-8 p-12 text-center bg-muted/20 transition-colors",
          dropSlot === 0 && "border-accent bg-accent/10"
        )}
      >
        <Sparkles className="h-10 w-10 text-primary/40 mb-3" />
        <h3 className="text-h4">Stranica je prazna</h3>
        <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
          Prevucite widget iz levog menija ili kliknite ispod da dodate prvu sekciju.
        </p>
        <Button onClick={() => onAddBlockAtIndex(0)} className="gap-2 text-xs">
          <Plus className="h-4 w-4" />
          Dodaj prvu sekciju
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-background pb-24">
      {blocks.map((block, index) => {
        const isSelected = selectedBlockId === block.id && !isLivePreview;

        // Device visibility handling
        const hiddenClass = cn(
          block.style.hideDesktop && "lg:hidden",
          block.style.hideTablet && "md:max-lg:hidden",
          block.style.hideMobile && "max-md:hidden"
        );

        const isHiddenOnCurrentEditorDevice =
          !isLivePreview &&
          ((deviceMode === "desktop" && block.style.hideDesktop) ||
            (deviceMode === "tablet" && block.style.hideTablet) ||
            (deviceMode === "mobile" && block.style.hideMobile));

        // Container style tokens
        const widthClass = block.style.containerWidth || "max-w-7xl";
        const paddingClass = block.style.paddingY || "py-14";
        const alignClass = block.style.textAlign || "text-left";
        const radiusClass = block.style.borderRadius || "rounded-lg";
        const shadowClass = block.style.cardShadow || "shadow-none";

        let bgClass = "bg-transparent text-foreground";
        if (block.style.bgTheme === "white") bgClass = "bg-white text-neutral-900 border-b";
        if (block.style.bgTheme === "surface") bgClass = "bg-surface text-foreground";
        if (block.style.bgTheme === "primary") bgClass = "bg-primary text-primary-foreground";
        if (block.style.bgTheme === "dark") bgClass = "bg-neutral-950 text-white";
        if (block.style.bgTheme === "gradient")
          bgClass = "bg-gradient-to-r from-[#0C2A1E] via-[#14503A] to-[#081C14] text-white";

        const animClass =
          block.style.animation === "fade-in"
            ? "animate-in fade-in duration-700"
            : block.style.animation === "slide-up"
            ? "animate-in fade-in slide-in-from-bottom-6 duration-700"
            : block.style.animation === "zoom-in"
            ? "animate-in fade-in zoom-in-95 duration-500"
            : "";

        const label = block.style.label || VISUAL_BLOCK_LABELS[block.type] || block.type;

        return (
          <React.Fragment key={block.id}>
            {/* Drop Zone + Insert Button Between Sections */}
            {!isLivePreview && (
              <div
                onDragOver={(e) => handleDragOverSlot(e, index)}
                onDragLeave={() => setDropSlot(null)}
                onDrop={(e) => handleDropOnSlot(e, index)}
                className={cn(
                  "relative h-5 group flex items-center justify-center z-20 transition-all",
                  dropSlot === index && "h-10 bg-accent/10 border-y-2 border-dashed border-accent"
                )}
              >
                {dropSlot === index ? (
                  <span className="text-[11px] font-bold text-accent">Spustite element ovde</span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddBlockAtIndex(index);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 bg-primary text-primary-foreground hover:bg-primary/90 h-6 px-3 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-md cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Ubaci sekciju ovde</span>
                    </button>
                    <div className="absolute inset-x-8 h-px bg-primary/25 opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  </>
                )}
              </div>
            )}

            <section
              id={block.style.anchorId || block.id}
              draggable={!isLivePreview}
              onDragStart={(e) => {
                if (isLivePreview) return;
                setDragBlockIdx(index);
                e.dataTransfer.setData("text/plain", String(index));
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragEnd={() => {
                setDragBlockIdx(null);
                setDropSlot(null);
              }}
              onClick={() => !isLivePreview && onSelectBlock(block.id)}
              className={cn(
                "relative transition-all duration-150 group scroll-mt-24",
                bgClass,
                paddingClass,
                animClass,
                isLivePreview ? hiddenClass : "",
                isHiddenOnCurrentEditorDevice && "opacity-40 grayscale",
                block.style.customClasses,
                !isLivePreview && "cursor-pointer hover:ring-2 hover:ring-primary/40",
                isSelected && "ring-2 ring-primary ring-offset-2 z-10"
              )}
            >
              {/* Hidden-device indicator inside Editor */}
              {isHiddenOnCurrentEditorDevice && (
                <div className="absolute top-2 right-3 z-30 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                  <EyeOff className="h-3 w-3" />
                  Sakriveno ({deviceMode})
                </div>
              )}

              {/* Floating Elementor Toolbar */}
              {!isLivePreview && (
                <div
                  className={cn(
                    "absolute -top-3.5 left-4 flex items-center gap-0.5 bg-primary text-primary-foreground px-2 py-1 rounded-md shadow-lg text-[11px] font-medium z-30 transition-all",
                    isSelected
                      ? "opacity-100 scale-100"
                      : "opacity-0 group-hover:opacity-100 scale-95 pointer-events-none group-hover:pointer-events-auto"
                  )}
                >
                  <span
                    className="flex items-center gap-1 font-bold text-[10px] pr-1.5 mr-0.5 border-r border-white/20 cursor-grab"
                    title="Prevuci sekciju"
                  >
                    <GripVertical className="h-3 w-3 opacity-70" />
                    <span className="max-w-[140px] truncate">{label}</span>
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(index, "up");
                    }}
                    disabled={index === 0}
                    className="p-1 hover:bg-white/20 rounded disabled:opacity-30 cursor-pointer"
                    title="Pomeri gore"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(index, "down");
                    }}
                    disabled={index === blocks.length - 1}
                    className="p-1 hover:bg-white/20 rounded disabled:opacity-30 cursor-pointer"
                    title="Pomeri dole"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {onCopyStyle && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyStyle(block);
                      }}
                      className="p-1 hover:bg-white/20 rounded cursor-pointer"
                      title="Kopiraj stil sekcije"
                    >
                      <Paintbrush className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {onPasteStyle && hasCopiedStyle && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPasteStyle(block.id);
                      }}
                      className="p-1 hover:bg-white/20 rounded text-amber-300 cursor-pointer"
                      title="Nalepi stil sekcije"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateBlock(index);
                    }}
                    className="p-1 hover:bg-white/20 rounded cursor-pointer"
                    title="Dupliraj"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBlock(block.id);
                    }}
                    className="p-1 hover:bg-white/20 rounded cursor-pointer"
                    title="Podešavanja"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteBlock(index);
                    }}
                    className="p-1 hover:bg-destructive text-rose-200 rounded cursor-pointer ml-0.5"
                    title="Obriši blok"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Content Container */}
              <div className={cn("mx-auto px-5 md:px-8", widthClass, alignClass)}>
                {block.type === "hero" && (
                  <RenderHeroBlock block={block as HeroVisualBlock} radiusClass={radiusClass} />
                )}
                {block.type === "heading" && (
                  <RenderHeadingBlock block={block as HeadingVisualBlock} alignClass={alignClass} />
                )}
                {block.type === "richText" && (
                  <RenderRichTextBlock block={block as RichTextVisualBlock} />
                )}
                {block.type === "featuresGrid" && (
                  <RenderFeaturesGridBlock
                    block={block as FeaturesGridVisualBlock}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "ctaBanner" && (
                  <RenderCtaBannerBlock
                    block={block as CtaBannerVisualBlock}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "faqAccordion" && (
                  <RenderFaqAccordionBlock
                    block={block as FaqAccordionVisualBlock}
                    radiusClass={radiusClass}
                  />
                )}
                {block.type === "statsCounter" && (
                  <RenderStatsCounterBlock block={block as StatsCounterVisualBlock} />
                )}
                {block.type === "image" && (
                  <RenderImageBlock
                    block={block as ImageVisualBlock}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "gallery" && (
                  <RenderGalleryBlock
                    block={block as GalleryVisualBlock}
                    radiusClass={radiusClass}
                  />
                )}
                {block.type === "contactCard" && (
                  <RenderContactCardBlock
                    block={block as ContactCardVisualBlock}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "spacerDivider" && (
                  <RenderSpacerDividerBlock block={block as SpacerDividerVisualBlock} />
                )}
                {block.type === "testimonialSlider" && (
                  <RenderTestimonialSlider
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "pricingTable" && (
                  <RenderPricingTable
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "countdownTimer" && (
                  <RenderCountdownTimer block={block} radiusClass={radiusClass} />
                )}
                {block.type === "tabsShowcase" && (
                  <RenderTabsShowcase
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "logoCarousel" && (
                  <RenderLogoCarousel block={block} radiusClass={radiusClass} />
                )}
                {block.type === "teamGrid" && (
                  <RenderTeamGrid
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "beforeAfter" && (
                  <RenderBeforeAfter
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "videoEmbed" && (
                  <RenderVideoEmbed
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "timeline" && (
                  <RenderTimeline
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
                {block.type === "mapEmbed" && (
                  <RenderMapEmbed
                    block={block}
                    radiusClass={radiusClass}
                    shadowClass={shadowClass}
                  />
                )}
              </div>
            </section>
          </React.Fragment>
        );
      })}

      {/* Bottom Drop Zone & Add Section */}
      {!isLivePreview && (
        <div
          onDragOver={(e) => handleDragOverSlot(e, blocks.length)}
          onDragLeave={() => setDropSlot(null)}
          onDrop={(e) => handleDropOnSlot(e, blocks.length)}
          className={cn(
            "flex justify-center p-8 transition-colors",
            dropSlot === blocks.length && "bg-accent/10 border-t-2 border-dashed border-accent"
          )}
        >
          <Button
            type="button"
            onClick={() => onAddBlockAtIndex(blocks.length)}
            variant="outline"
            className="border-dashed border-2 px-6 py-5 h-auto gap-2 text-xs font-semibold hover:border-primary hover:bg-primary/5 cursor-pointer rounded-xl"
          >
            <Plus className="h-4 w-4 text-primary" />
            {dropSlot === blocks.length
              ? "Spustite element na dno stranice"
              : "Dodaj novu sekciju na dno"}
          </Button>
        </div>
      )}
    </div>
  );
}

// ----------------- CORE SUB-RENDERERS -----------------

function RenderHeroBlock({ block, radiusClass }: { block: HeroVisualBlock; radiusClass: string }) {
  return (
    <div className={cn("relative overflow-hidden p-8 md:p-16 text-primary-foreground", radiusClass)}>
      {block.imageUrl && (
        <>
          <OptImg
            src={block.imageUrl}
            alt={block.title}
            width={1600}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-primary"
            style={{ opacity: (block.overlayOpacity ?? 75) / 100 }}
          />
        </>
      )}

      <div className="relative z-10 max-w-3xl space-y-4">
        {block.badge && (
          <span className="inline-block bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground rounded-[var(--radius)]">
            {block.badge}
          </span>
        )}
        <h1 className="text-h1 text-white">{block.title}</h1>
        {block.subtitle && (
          <p className="text-body-lg text-white/85 max-w-2xl">{block.subtitle}</p>
        )}
        <div className="flex flex-wrap gap-3 pt-4">
          {block.primaryButtonText && (
            <a
              href={block.primaryButtonUrl || "#"}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-md font-semibold text-sm hover:bg-accent/90 transition-colors"
            >
              {block.primaryButtonText}
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
          {block.secondaryButtonText && (
            <a
              href={block.secondaryButtonUrl || "#"}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 border border-white/30 bg-white/5 text-white px-6 py-3 rounded-md font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              {block.secondaryButtonText}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function RenderHeadingBlock({
  block,
  alignClass,
}: {
  block: HeadingVisualBlock;
  alignClass: string;
}) {
  const isCenter = alignClass.includes("text-center");
  const isRight = alignClass.includes("text-right");
  return (
    <div className="space-y-3">
      {block.eyebrow && <p className="label-caps text-accent font-bold">{block.eyebrow}</p>}
      {block.level === "h1" && <h1 className="text-h1">{block.title}</h1>}
      {block.level === "h2" && <h2 className="text-h2">{block.title}</h2>}
      {block.level === "h3" && <h3 className="text-h3">{block.title}</h3>}
      {block.level === "h4" && <h4 className="text-h4">{block.title}</h4>}

      {block.subtitle && (
        <p
          className={cn(
            "text-body-lg text-muted-foreground max-w-2xl",
            isCenter && "mx-auto",
            isRight && "ml-auto"
          )}
        >
          {block.subtitle}
        </p>
      )}
      {block.showDivider && (
        <div
          className={cn(
            "h-1 w-16 bg-accent rounded-full mt-4",
            isCenter ? "mx-auto" : isRight ? "ml-auto" : ""
          )}
        />
      )}
    </div>
  );
}

function RenderRichTextBlock({ block }: { block: RichTextVisualBlock }) {
  return (
    <div
      className="rich-text"
      dangerouslySetInnerHTML={{ __html: block.contentHtml }}
    />
  );
}

function RenderFeaturesGridBlock({
  block,
  radiusClass,
  shadowClass,
}: {
  block: FeaturesGridVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const colClass =
    block.columns === 2
      ? "sm:grid-cols-2"
      : block.columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : "sm:grid-cols-2 lg:grid-cols-3";

  const cardVariantClass =
    block.cardStyle === "flat"
      ? "bg-muted/30 border-transparent"
      : block.cardStyle === "bordered"
      ? "bg-card border-2 border-border"
      : "bg-card border shadow-sm";

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>}
        </div>
      )}

      <div className={cn("grid gap-6", colClass)}>
        {block.items.map((item) => {
          const Icon = ICON_MAP[item.iconName] || Sparkles;
          return (
            <div
              key={item.id}
              className={cn(
                "p-6 text-card-foreground transition-all hover:border-primary/50 group flex flex-col justify-between",
                cardVariantClass,
                radiusClass,
                shadowClass
              )}
            >
              <div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary grid place-items-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-h4 text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.linkText && (
                <a
                  href={item.linkUrl || "#"}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-5 pt-3 border-t border-border flex items-center gap-1 text-xs font-bold text-accent hover:underline"
                >
                  <span>{item.linkText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RenderCtaBannerBlock({
  block,
  radiusClass,
  shadowClass,
}: {
  block: CtaBannerVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden p-8 md:p-14 bg-primary text-primary-foreground flex flex-col md:flex-row items-center justify-between gap-8",
        radiusClass,
        shadowClass
      )}
    >
      {block.bgImageUrl && (
        <>
          <OptImg
            src={block.bgImageUrl}
            alt=""
            width={1280}
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-primary/75" />
        </>
      )}

      <div className="relative z-10 space-y-3 max-w-2xl">
        {block.badge && (
          <span className="inline-block bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground rounded-[var(--radius)]">
            {block.badge}
          </span>
        )}
        <h2 className="text-h2 text-white">{block.title}</h2>
        <p className="text-sm md:text-base text-white/85">{block.description}</p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
        <a
          href={block.buttonUrl || "#"}
          onClick={(e) => e.stopPropagation()}
          className="bg-accent text-accent-foreground px-6 py-3.5 rounded-md font-semibold text-sm hover:bg-accent/90 transition-colors shadow-lg"
        >
          {block.buttonText}
        </a>
        {block.secondaryButtonText && (
          <a
            href={block.secondaryButtonUrl || "#"}
            onClick={(e) => e.stopPropagation()}
            className="border border-white/30 text-white px-5 py-3.5 rounded-md font-semibold text-sm hover:bg-white/10 transition-colors"
          >
            {block.secondaryButtonText}
          </a>
        )}
      </div>
    </div>
  );
}

function RenderFaqAccordionBlock({
  block,
  radiusClass,
}: {
  block: FaqAccordionVisualBlock;
  radiusClass: string;
}) {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>}
        </div>
      )}

      <div className="space-y-3">
        {block.items.map((item) => (
          <details
            key={item.id}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "group border bg-card p-5 open:ring-1 open:ring-primary/40 transition-all",
              radiusClass
            )}
          >
            <summary className="flex items-center justify-between cursor-pointer font-semibold text-sm md:text-base select-none list-none text-foreground">
              <span>{item.question}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground group-open:rotate-180 transition-transform shrink-0 ml-3" />
            </summary>
            <p className="text-sm text-muted-foreground mt-3 pt-3 border-t leading-relaxed">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}

function RenderStatsCounterBlock({ block }: { block: StatsCounterVisualBlock }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
      {block.items.map((item) => (
        <div key={item.id} className="p-4">
          <div className="font-display text-3xl md:text-5xl font-bold text-primary tabular-nums">
            {item.value}
            <span className="text-accent text-2xl md:text-3xl">{item.suffix}</span>
          </div>
          <p className="label-caps text-muted-foreground mt-2">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

function RenderImageBlock({
  block,
  radiusClass,
  shadowClass,
}: {
  block: ImageVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const ratioClass =
    block.aspectRatio === "4/3"
      ? "aspect-[4/3]"
      : block.aspectRatio === "1/1"
      ? "aspect-square"
      : block.aspectRatio === "21/9"
      ? "aspect-[21/9]"
      : block.aspectRatio === "auto"
      ? ""
      : "aspect-video";

  return (
    <figure className="space-y-2">
      <div className={cn("overflow-hidden bg-muted border", ratioClass, radiusClass, shadowClass)}>
        <OptImg
          src={block.imageUrl}
          alt={block.altText || "Slika"}
          width={1280}
          className={cn(
            "w-full object-cover",
            block.aspectRatio === "auto" ? "h-auto" : "h-full"
          )}
        />
      </div>
      {block.caption && (
        <figcaption className="text-xs text-center text-muted-foreground italic">
          {block.caption}
        </figcaption>
      )}
    </figure>
  );
}

function RenderGalleryBlock({
  block,
  radiusClass,
}: {
  block: GalleryVisualBlock;
  radiusClass: string;
}) {
  const colClass =
    block.columns === 2
      ? "grid-cols-2"
      : block.columns === 4
      ? "grid-cols-2 md:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3";
  return (
    <div className="space-y-4">
      {block.title && <h2 className="text-h3 mb-4">{block.title}</h2>}
      <div className={cn("grid gap-4", colClass)}>
        {block.images.map((img) => (
          <figure key={img.id} className={cn("overflow-hidden bg-muted border relative", radiusClass)}>
            <div className="aspect-[4/3] overflow-hidden">
              <OptImg
                src={img.url}
                alt={img.caption || "Slika"}
                width={640}
                height={480}
                className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
            {img.caption && (
              <figcaption className="p-2 text-xs text-muted-foreground truncate bg-card">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}

function RenderContactCardBlock({
  block,
  radiusClass,
  shadowClass,
}: {
  block: ContactCardVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  return (
    <div className={cn("p-6 sm:p-8 border bg-card space-y-6", radiusClass, shadowClass)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-h3">{block.title}</h2>
        {block.showMapButton && block.address && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(block.address)}`}
            target="_blank"
            rel="noreferrer noopener"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            <MapPin className="h-3.5 w-3.5" />
            Otvori u mapama
          </a>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        {block.phone && (
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-muted/40">
            <Phone className="h-5 w-5 text-accent shrink-0" />
            <div className="min-w-0">
              <p className="label-caps text-muted-foreground">Telefon</p>
              <p className="font-semibold mt-1 tabular-nums truncate">{block.phone}</p>
            </div>
          </div>
        )}
        {block.email && (
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-muted/40">
            <Mail className="h-5 w-5 text-accent shrink-0" />
            <div className="min-w-0">
              <p className="label-caps text-muted-foreground">Email</p>
              <p className="font-semibold mt-1 truncate">{block.email}</p>
            </div>
          </div>
        )}
        {block.workingHours && (
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-muted/40">
            <Clock className="h-5 w-5 text-accent shrink-0" />
            <div className="min-w-0">
              <p className="label-caps text-muted-foreground">Radno vreme</p>
              <p className="font-semibold mt-1">{block.workingHours}</p>
            </div>
          </div>
        )}
        {block.address && (
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-muted/40">
            <MapPin className="h-5 w-5 text-accent shrink-0" />
            <div className="min-w-0">
              <p className="label-caps text-muted-foreground">Adresa</p>
              <p className="font-semibold mt-1">{block.address}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RenderSpacerDividerBlock({ block }: { block: SpacerDividerVisualBlock }) {
  return (
    <div className={cn("flex items-center justify-center", block.height)}>
      {block.showLine && <div className="w-full border-t border-border" />}
    </div>
  );
}
