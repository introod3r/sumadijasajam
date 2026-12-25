import React from "react";
import { 
  AnyVisualBlock, 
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
  SpacerDividerVisualBlock
} from "@/lib/cms/visualBlocks";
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
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VisualCanvasRendererProps {
  blocks: AnyVisualBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onMoveBlock: (index: number, direction: "up" | "down") => void;
  onDuplicateBlock: (index: number) => void;
  onDeleteBlock: (index: number) => void;
  onAddBlockAtIndex: (index: number) => void;
  isLivePreview?: boolean;
}

// Icon mapper for features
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

export function VisualCanvasRenderer({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onAddBlockAtIndex,
  isLivePreview = false,
}: VisualCanvasRendererProps) {
  if (blocks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] border-2 border-dashed rounded-2xl m-8 p-12 text-center bg-muted/20">
        <Sparkles className="h-10 w-10 text-primary/40 mb-3" />
        <h3 className="text-base font-bold">Stranica je prazna</h3>
        <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
          Izaberite blokove iz levog menija da započnete vizuelno kreiranje stranice.
        </p>
        <Button onClick={() => onAddBlockAtIndex(0)} className="gap-2 text-xs">
          <Plus className="h-4 w-4" />
          Dodaj prvu sekciju
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-background pb-32">
      {blocks.map((block, index) => {
        const isSelected = selectedBlockId === block.id && !isLivePreview;

        // Container Width mapping
        const widthClass = block.style.containerWidth || "max-w-7xl";
        const paddingClass = block.style.paddingY || "py-14";
        const alignClass = block.style.textAlign || "text-left";
        const radiusClass = block.style.borderRadius || "rounded-lg";
        const shadowClass = block.style.cardShadow || "shadow-none";

        // Background theme mapping
        let bgClass = "bg-transparent text-foreground";
        if (block.style.bgTheme === "white") bgClass = "bg-white text-neutral-900 border-b";
        if (block.style.bgTheme === "surface") bgClass = "bg-surface text-foreground";
        if (block.style.bgTheme === "primary") bgClass = "bg-primary text-primary-foreground";
        if (block.style.bgTheme === "dark") bgClass = "bg-neutral-950 text-white";
        if (block.style.bgTheme === "gradient") bgClass = "bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white";

        return (
          <React.Fragment key={block.id}>
            {/* Inline Add Section Button Between Blocks */}
            {!isLivePreview && (
              <div className="relative h-4 group flex items-center justify-center z-20">
                <button
                  type="button"
                  onClick={() => onAddBlockAtIndex(index)}
                  className="opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100 bg-primary text-primary-foreground hover:bg-primary/90 h-6 px-3 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-md cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>Dodaj sekciju</span>
                </button>
                <div className="absolute inset-x-8 h-px bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
              </div>
            )}

            {/* Block Wrapper with Elementor-style selection borders */}
            <div
              onClick={() => !isLivePreview && onSelectBlock(block.id)}
              className={cn(
                "relative transition-all duration-150 group",
                bgClass,
                paddingClass,
                block.style.customClasses,
                !isLivePreview && "cursor-pointer hover:ring-2 hover:ring-primary/40",
                isSelected && "ring-2 ring-primary ring-offset-2 z-10"
              )}
            >
              {/* Floating Action Toolbar on Selected / Hover */}
              {!isLivePreview && (
                <div
                  className={cn(
                    "absolute -top-3.5 left-6 flex items-center gap-1 bg-primary text-primary-foreground px-2.5 py-1 rounded-md shadow-lg text-[11px] font-medium z-30 transition-all",
                    isSelected ? "opacity-100 scale-100" : "opacity-0 group-hover:opacity-100 scale-95 pointer-events-none group-hover:pointer-events-auto"
                  )}
                >
                  <span className="font-bold uppercase tracking-wider text-[10px] pr-1.5 border-r border-white/20">
                    {block.type}
                  </span>
                  
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onMoveBlock(index, "up"); }}
                    disabled={index === 0}
                    className="p-1 hover:bg-white/20 rounded disabled:opacity-30 cursor-pointer"
                    title="Pomeri gore"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onMoveBlock(index, "down"); }}
                    disabled={index === blocks.length - 1}
                    className="p-1 hover:bg-white/20 rounded disabled:opacity-30 cursor-pointer"
                    title="Pomeri dole"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDuplicateBlock(index); }}
                    className="p-1 hover:bg-white/20 rounded cursor-pointer"
                    title="Dupliraj"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onSelectBlock(block.id); }}
                    className="p-1 hover:bg-white/20 rounded cursor-pointer"
                    title="Podešavanja"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDeleteBlock(index); }}
                    className="p-1 hover:bg-destructive text-rose-200 rounded cursor-pointer ml-1"
                    title="Obriši blok"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Block Content Container */}
              <div className={cn("mx-auto px-5 md:px-8", widthClass, alignClass)}>
                {/* 1. HERO BLOCK */}
                {block.type === "hero" && (
                  <RenderHeroBlock block={block as HeroVisualBlock} radiusClass={radiusClass} />
                )}

                {/* 2. HEADING BLOCK */}
                {block.type === "heading" && (
                  <RenderHeadingBlock block={block as HeadingVisualBlock} alignClass={alignClass} />
                )}

                {/* 3. RICH TEXT BLOCK */}
                {block.type === "richText" && (
                  <RenderRichTextBlock block={block as RichTextVisualBlock} />
                )}

                {/* 4. FEATURES GRID */}
                {block.type === "featuresGrid" && (
                  <RenderFeaturesGridBlock block={block as FeaturesGridVisualBlock} radiusClass={radiusClass} shadowClass={shadowClass} />
                )}

                {/* 5. CTA BANNER */}
                {block.type === "ctaBanner" && (
                  <RenderCtaBannerBlock block={block as CtaBannerVisualBlock} radiusClass={radiusClass} shadowClass={shadowClass} />
                )}

                {/* 6. FAQ ACCORDION */}
                {block.type === "faqAccordion" && (
                  <RenderFaqAccordionBlock block={block as FaqAccordionVisualBlock} radiusClass={radiusClass} />
                )}

                {/* 7. STATS COUNTER */}
                {block.type === "statsCounter" && (
                  <RenderStatsCounterBlock block={block as StatsCounterVisualBlock} />
                )}

                {/* 8. IMAGE */}
                {block.type === "image" && (
                  <RenderImageBlock block={block as ImageVisualBlock} radiusClass={radiusClass} shadowClass={shadowClass} />
                )}

                {/* 9. GALLERY */}
                {block.type === "gallery" && (
                  <RenderGalleryBlock block={block as GalleryVisualBlock} radiusClass={radiusClass} />
                )}

                {/* 10. CONTACT CARD */}
                {block.type === "contactCard" && (
                  <RenderContactCardBlock block={block as ContactCardVisualBlock} radiusClass={radiusClass} shadowClass={shadowClass} />
                )}

                {/* 11. SPACER / DIVIDER */}
                {block.type === "spacerDivider" && (
                  <RenderSpacerDividerBlock block={block as SpacerDividerVisualBlock} />
                )}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {/* Bottom Add Section Button */}
      {!isLivePreview && (
        <div className="flex justify-center p-8">
          <Button
            type="button"
            onClick={() => onAddBlockAtIndex(blocks.length)}
            variant="outline"
            className="border-dashed border-2 px-6 py-6 h-auto gap-2 text-xs font-semibold hover:border-primary hover:bg-primary/5 cursor-pointer rounded-xl"
          >
            <Plus className="h-4 w-4 text-primary" />
            Dodaj novu sekciju na dno
          </Button>
        </div>
      )}
    </div>
  );
}

// ----------------- SUB-RENDERERS -----------------

function RenderHeroBlock({ block, radiusClass }: { block: HeroVisualBlock; radiusClass: string }) {
  return (
    <div className={cn("relative overflow-hidden p-8 md:p-16 text-primary-foreground", radiusClass)}>
      {block.imageUrl && (
        <>
          <img
            src={block.imageUrl}
            alt={block.title}
            className="absolute inset-0 h-full w-full object-cover -z-20"
          />
          <div
            className="absolute inset-0 bg-primary -z-10"
            style={{ opacity: (block.overlayOpacity ?? 75) / 100 }}
          />
        </>
      )}

      <div className="max-w-3xl space-y-4">
        {block.badge && (
          <span className="inline-block bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground rounded-[var(--radius)]">
            {block.badge}
          </span>
        )}
        <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight text-white leading-tight">
          {block.title}
        </h1>
        {block.subtitle && (
          <p className="text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
            {block.subtitle}
          </p>
        )}
        <div className="flex flex-wrap gap-3 pt-4">
          {block.primaryButtonText && (
            <a
              href={block.primaryButtonUrl || "#"}
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-[var(--radius)] font-bold text-sm hover:bg-accent/90 transition-colors"
            >
              {block.primaryButtonText}
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
          {block.secondaryButtonText && (
            <a
              href={block.secondaryButtonUrl || "#"}
              className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-[var(--radius)] font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              {block.secondaryButtonText}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function RenderHeadingBlock({ block, alignClass }: { block: HeadingVisualBlock; alignClass: string }) {
  const isCenter = alignClass.includes("text-center");
  return (
    <div className="space-y-3">
      {block.eyebrow && (
        <p className="label-caps text-primary font-bold tracking-widest">{block.eyebrow}</p>
      )}
      {block.level === "h1" && <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight">{block.title}</h1>}
      {block.level === "h2" && <h2 className="text-2xl md:text-4xl font-display font-bold tracking-tight">{block.title}</h2>}
      {block.level === "h3" && <h3 className="text-xl md:text-2xl font-display font-bold">{block.title}</h3>}
      {block.level === "h4" && <h4 className="text-lg md:text-xl font-display font-semibold">{block.title}</h4>}
      
      {block.subtitle && (
        <p className="text-sm md:text-base text-muted-foreground max-w-2xl">{block.subtitle}</p>
      )}
      {block.showDivider && (
        <div className={cn("h-1 w-16 bg-accent rounded-full mt-4", isCenter ? "mx-auto" : "")} />
      )}
    </div>
  );
}

function RenderRichTextBlock({ block }: { block: RichTextVisualBlock }) {
  return (
    <div 
      className="prose prose-neutral dark:prose-invert max-w-none text-base leading-relaxed"
      dangerouslySetInnerHTML={{ __html: block.contentHtml }}
    />
  );
}

function RenderFeaturesGridBlock({ block, radiusClass, shadowClass }: { block: FeaturesGridVisualBlock; radiusClass: string; shadowClass: string }) {
  const colClass = block.columns === 2 ? "sm:grid-cols-2" : block.columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-2xl md:text-3xl font-display font-bold">{block.title}</h2>}
          {block.subtitle && <p className="text-sm text-muted-foreground">{block.subtitle}</p>}
        </div>
      )}

      <div className={cn("grid gap-6", colClass)}>
        {block.items.map((item) => {
          const Icon = ICON_MAP[item.iconName] || Sparkles;
          return (
            <div
              key={item.id}
              className={cn(
                "p-6 border bg-card text-card-foreground transition-all hover:border-primary/50 group flex flex-col justify-between",
                radiusClass,
                shadowClass
              )}
            >
              <div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary grid place-items-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold font-display text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.linkText && (
                <div className="mt-5 pt-3 border-t border-border flex items-center gap-1 text-xs font-bold text-accent group-hover:text-accent/90">
                  <span>{item.linkText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RenderCtaBannerBlock({ block, radiusClass, shadowClass }: { block: CtaBannerVisualBlock; radiusClass: string; shadowClass: string }) {
  return (
    <div className={cn("p-8 md:p-14 bg-primary text-primary-foreground flex flex-col md:flex-row items-center justify-between gap-8", radiusClass, shadowClass)}>
      <div className="space-y-3 max-w-2xl">
        {block.badge && (
          <span className="inline-block bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground rounded-[var(--radius)]">
            {block.badge}
          </span>
        )}
        <h2 className="text-2xl md:text-4xl font-display font-extrabold text-white">
          {block.title}
        </h2>
        <p className="text-sm md:text-base text-white/80">
          {block.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 shrink-0">
        <a
          href={block.buttonUrl || "#"}
          className="bg-accent text-accent-foreground px-6 py-3.5 rounded-[var(--radius)] font-bold text-sm hover:bg-accent/90 transition-colors shadow-lg"
        >
          {block.buttonText}
        </a>
        {block.secondaryButtonText && (
          <a
            href={block.secondaryButtonUrl || "#"}
            className="border border-white/30 text-white px-5 py-3.5 rounded-[var(--radius)] font-semibold text-sm hover:bg-white/10 transition-colors"
          >
            {block.secondaryButtonText}
          </a>
        )}
      </div>
    </div>
  );
}

function RenderFaqAccordionBlock({ block, radiusClass }: { block: FaqAccordionVisualBlock; radiusClass: string }) {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center space-y-2">
          {block.title && <h2 className="text-2xl md:text-3xl font-display font-bold">{block.title}</h2>}
          {block.subtitle && <p className="text-sm text-muted-foreground">{block.subtitle}</p>}
        </div>
      )}

      <div className="space-y-3">
        {block.items.map((item) => (
          <details
            key={item.id}
            className={cn("group border bg-card p-5 open:ring-1 open:ring-primary/40 transition-all", radiusClass)}
          >
            <summary className="flex items-center justify-between cursor-pointer font-bold text-sm md:text-base select-none list-none text-foreground">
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
          <div className="font-display text-3xl md:text-5xl font-extrabold text-primary">
            {item.value}<span className="text-accent text-2xl md:text-3xl">{item.suffix}</span>
          </div>
          <p className="text-xs md:text-sm font-semibold uppercase tracking-wider text-muted-foreground mt-2">
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}

function RenderImageBlock({ block, radiusClass, shadowClass }: { block: ImageVisualBlock; radiusClass: string; shadowClass: string }) {
  return (
    <figure className="space-y-2">
      <div className={cn("overflow-hidden bg-muted aspect-video", radiusClass, shadowClass)}>
        <img
          src={block.imageUrl}
          alt={block.altText || "Slika"}
          className="h-full w-full object-cover"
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

function RenderGalleryBlock({ block, radiusClass }: { block: GalleryVisualBlock; radiusClass: string }) {
  const colClass = block.columns === 2 ? "grid-cols-2" : block.columns === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 md:grid-cols-3";
  return (
    <div className="space-y-4">
      {block.title && <h3 className="text-xl font-bold font-display mb-4">{block.title}</h3>}
      <div className={cn("grid gap-4", colClass)}>
        {block.images.map((img) => (
          <div key={img.id} className={cn("overflow-hidden bg-muted aspect-[4/3]", radiusClass)}>
            <img src={img.url} alt={img.caption || "Slika"} className="h-full w-full object-cover hover:scale-105 transition-transform" />
          </div>
        ))}
      </div>
    </div>
  );
}

function RenderContactCardBlock({ block, radiusClass, shadowClass }: { block: ContactCardVisualBlock; radiusClass: string; shadowClass: string }) {
  return (
    <div className={cn("p-8 border bg-card space-y-6", radiusClass, shadowClass)}>
      <h3 className="text-xl font-bold font-display">{block.title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        {block.phone && (
          <div className="flex items-center gap-3 p-3 rounded bg-muted/40">
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase">Telefon</p>
              <p className="font-semibold">{block.phone}</p>
            </div>
          </div>
        )}
        {block.email && (
          <div className="flex items-center gap-3 p-3 rounded bg-muted/40">
            <Mail className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase">Email</p>
              <p className="font-semibold">{block.email}</p>
            </div>
          </div>
        )}
        {block.workingHours && (
          <div className="flex items-center gap-3 p-3 rounded bg-muted/40">
            <Clock className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase">Radno vreme</p>
              <p className="font-semibold">{block.workingHours}</p>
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
