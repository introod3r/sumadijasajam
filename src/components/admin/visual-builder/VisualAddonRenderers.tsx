import React, { useEffect, useState } from "react";
import {
  TestimonialSliderVisualBlock,
  PricingTableVisualBlock,
  CountdownTimerVisualBlock,
  TabsShowcaseVisualBlock,
  LogoCarouselVisualBlock,
  TeamGridVisualBlock,
  BeforeAfterVisualBlock,
  VideoEmbedVisualBlock,
  TimelineVisualBlock,
  MapEmbedVisualBlock,
} from "@/lib/cms/visualBlocks";
import { getFullMediaUrl, getOptimizedMediaUrl } from "@/lib/api/storage";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  MoveHorizontal,
  Play,
  ExternalLink,
} from "lucide-react";

function OptimizedImg({
  src,
  alt,
  width = 800,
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

// 1. Testimonial Carousel / Slider (Elementor Pro)
export function RenderTestimonialSlider({
  block,
  radiusClass,
  shadowClass,
}: {
  block: TestimonialSliderVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const [idx, setIdx] = useState(0);
  const items = block.items || [];
  const safeIdx = items.length > 0 ? idx % items.length : 0;
  const active = items[safeIdx];

  if (!active) return null;

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div
        className={cn(
          "relative max-w-3xl mx-auto border bg-card text-card-foreground p-7 sm:p-10 text-center space-y-5",
          radiusClass,
          shadowClass
        )}
      >
        <div className="flex items-center justify-center gap-1 text-accent" aria-label={`Ocena ${active.rating} od 5`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                i < (active.rating || 5) ? "fill-accent text-accent" : "text-muted-foreground/30"
              )}
            />
          ))}
        </div>

        <blockquote className="text-base sm:text-lg leading-relaxed text-foreground italic max-w-2xl mx-auto">
          „{active.quote}”
        </blockquote>

        <div className="flex flex-col items-center gap-2 pt-2">
          {active.avatarUrl && (
            <OptimizedImg
              src={active.avatarUrl}
              alt={active.author}
              width={120}
              height={120}
              className="h-12 w-12 rounded-full object-cover border"
            />
          )}
          <div>
            <p className="font-display font-bold text-foreground">{active.author}</p>
            <p className="text-xs text-muted-foreground">
              {[active.role, active.company].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>

        {items.length > 1 && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIdx((prev) => (prev === 0 ? items.length - 1 : prev - 1));
              }}
              aria-label="Prethodni utisak"
              className="h-9 w-9 rounded-full border bg-background hover:bg-muted flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIdx(i);
                  }}
                  aria-label={`Utisak ${i + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all cursor-pointer",
                    i === safeIdx ? "w-6 bg-accent" : "w-2 bg-muted-foreground/30"
                  )}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIdx((prev) => (prev + 1) % items.length);
              }}
              aria-label="Sledeći utisak"
              className="h-9 w-9 rounded-full border bg-background hover:bg-muted flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 2. Pricing Table (Elementor Pro)
export function RenderPricingTable({
  block,
  radiusClass,
  shadowClass,
}: {
  block: PricingTableVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const colClass =
    block.columns === 2 ? "md:grid-cols-2 max-w-4xl mx-auto" : "md:grid-cols-3";

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div className={cn("grid gap-6 items-stretch", colClass)}>
        {block.tiers.map((tier) => (
          <div
            key={tier.id}
            className={cn(
              "relative flex flex-col p-6 sm:p-8 border bg-card text-card-foreground",
              tier.highlighted
                ? "border-accent ring-2 ring-accent/30 shadow-xl"
                : "border-border",
              radiusClass,
              shadowClass
            )}
          >
            {tier.badge && (
              <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent-foreground shadow-sm">
                {tier.badge}
              </span>
            )}

            <h3 className="text-h4 text-foreground">{tier.name}</h3>
            {tier.description && (
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                {tier.description}
              </p>
            )}

            <div className="mt-5 pb-5 border-b">
              <span className="font-display text-3xl sm:text-4xl font-bold text-primary tabular-nums">
                {tier.price}
              </span>
              {tier.period && (
                <span className="block text-xs text-muted-foreground mt-1">{tier.period}</span>
              )}
            </div>

            <ul className="mt-5 space-y-2.5 flex-1 text-sm">
              {tier.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5 text-foreground/90">
                  <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {tier.buttonText && (
              <a
                href={tier.buttonUrl || "#"}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  "mt-7 inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition-colors",
                  tier.highlighted
                    ? "bg-accent text-accent-foreground hover:bg-accent/90"
                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                <span>{tier.buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. Countdown Timer (Elementor Pro)
export function RenderCountdownTimer({
  block,
  radiusClass,
}: {
  block: CountdownTimerVisualBlock;
  radiusClass: string;
}) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    expired: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  useEffect(() => {
    const compute = () => {
      const target = new Date(block.targetDate).getTime();
      if (!Number.isFinite(target)) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
        return;
      }
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds, expired: false });
    };
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [block.targetDate]);

  const units = [
    { label: "Dana", value: timeLeft.days },
    { label: "Sati", value: timeLeft.hours },
    { label: "Minuta", value: timeLeft.minutes },
    { label: "Sekundi", value: timeLeft.seconds },
  ];

  return (
    <div className={cn("text-center space-y-6 p-6 sm:p-10", radiusClass)}>
      <div className="space-y-2 max-w-2xl mx-auto">
        {block.eyebrow && <p className="label-caps text-gold">{block.eyebrow}</p>}
        <h2 className="text-h2">{block.title}</h2>
        {block.subtitle && <p className="text-sm sm:text-base opacity-80">{block.subtitle}</p>}
      </div>

      {timeLeft.expired ? (
        <p className="font-display text-2xl font-bold text-accent">
          {block.expiredText || "Događaj je počeo!"}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-xl border border-current/15 bg-black/15 backdrop-blur-xs px-4 py-5"
            >
              <span className="block font-display text-3xl sm:text-5xl font-bold tabular-nums leading-none">
                {String(u.value).padStart(2, "0")}
              </span>
              <span className="label-caps block mt-2 opacity-70">{u.label}</span>
            </div>
          ))}
        </div>
      )}

      {block.buttonText && (
        <div className="pt-2">
          <a
            href={block.buttonUrl || "#"}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-md text-sm font-semibold hover:bg-accent/90 transition-colors"
          >
            <span>{block.buttonText}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      )}
    </div>
  );
}

// 4. Advanced Tabs Showcase (Essential Addons)
export function RenderTabsShowcase({
  block,
  radiusClass,
  shadowClass,
}: {
  block: TabsShowcaseVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const [activeId, setActiveId] = useState(block.tabs[0]?.id || "");
  const activeTab = block.tabs.find((t) => t.id === activeId) || block.tabs[0];
  if (!activeTab) return null;

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {block.tabs.map((tab) => {
          const isSelected = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveId(tab.id);
              }}
              className={cn(
                "px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        className={cn(
          "grid gap-8 md:grid-cols-2 items-center border bg-card text-card-foreground p-6 sm:p-8",
          radiusClass,
          shadowClass
        )}
      >
        <div className="space-y-4">
          <h3 className="text-h3">{activeTab.title}</h3>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {activeTab.description}
          </p>
          {activeTab.bullets && activeTab.bullets.length > 0 && (
            <ul className="space-y-2 text-sm">
              {activeTab.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
          {activeTab.buttonText && (
            <a
              href={activeTab.buttonUrl || "#"}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              <span>{activeTab.buttonText}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
        </div>

        {activeTab.imageUrl && (
          <div className={cn("aspect-[4/3] overflow-hidden bg-muted border", radiusClass)}>
            <OptimizedImg
              src={activeTab.imageUrl}
              alt={activeTab.title}
              width={900}
              height={675}
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>
    </div>
  );
}

// 5. Partner / Brand Logo Strip (Happy Addons)
export function RenderLogoCarousel({
  block,
  radiusClass,
}: {
  block: LogoCarouselVisualBlock;
  radiusClass: string;
}) {
  return (
    <div className="space-y-6">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          {block.title && <h2 className="text-h3">{block.title}</h2>}
          {block.subtitle && <p className="text-sm text-muted-foreground">{block.subtitle}</p>}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {block.items.map((item) => {
          const inner = (
            <div
              className={cn(
                "h-24 border bg-card px-4 flex items-center justify-center text-center transition-all hover:border-accent hover:shadow-sm",
                radiusClass
              )}
            >
              {item.imageUrl ? (
                <OptimizedImg
                  src={item.imageUrl}
                  alt={item.name}
                  width={320}
                  className={cn(
                    "max-h-14 w-auto object-contain transition-all",
                    block.grayscale !== false && "grayscale opacity-75 hover:grayscale-0 hover:opacity-100"
                  )}
                />
              ) : (
                <span className="font-display font-semibold text-sm text-foreground/80">
                  {item.name}
                </span>
              )}
            </div>
          );
          return item.linkUrl && item.linkUrl !== "#" ? (
            <a
              key={item.id}
              href={item.linkUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
            >
              {inner}
            </a>
          ) : (
            <div key={item.id}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
}

// 6. Team / Speakers Grid (Essential Addons)
export function RenderTeamGrid({
  block,
  radiusClass,
  shadowClass,
}: {
  block: TeamGridVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const colClass =
    block.columns === 2
      ? "sm:grid-cols-2"
      : block.columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div className={cn("grid gap-6", colClass)}>
        {block.members.map((m) => (
          <div
            key={m.id}
            className={cn(
              "overflow-hidden border bg-card text-card-foreground flex flex-col",
              radiusClass,
              shadowClass
            )}
          >
            <div className="aspect-[4/3] bg-surface-2 flex items-center justify-center overflow-hidden">
              {m.photoUrl ? (
                <OptimizedImg
                  src={m.photoUrl}
                  alt={m.name}
                  width={600}
                  height={450}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-4xl font-bold text-primary/30">
                  {m.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-h4">{m.name}</h3>
              <p className="text-xs font-semibold text-accent mt-0.5">{m.role}</p>
              {m.bio && (
                <p className="text-sm text-muted-foreground mt-2.5 leading-relaxed flex-1">
                  {m.bio}
                </p>
              )}
              {(m.email || m.phone) && (
                <div className="mt-4 pt-3 border-t space-y-1 text-xs text-muted-foreground">
                  {m.email && (
                    <a
                      href={`mailto:${m.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 hover:text-foreground truncate"
                    >
                      <Mail className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span className="truncate">{m.email}</span>
                    </a>
                  )}
                  {m.phone && (
                    <a
                      href={`tel:${m.phone.replace(/\s/g, "")}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 hover:text-foreground tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span>{m.phone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 7. Before / After Image Comparison Slider (Happy / PowerPack Addons)
export function RenderBeforeAfter({
  block,
  radiusClass,
  shadowClass,
}: {
  block: BeforeAfterVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const [pos, setPos] = useState(50);

  return (
    <div className="space-y-6">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div
        className={cn(
          "relative aspect-[16/9] w-full overflow-hidden border bg-muted select-none",
          radiusClass,
          shadowClass
        )}
      >
        {/* After (base layer) */}
        <OptimizedImg
          src={block.afterImageUrl}
          alt={block.afterLabel}
          width={1280}
          height={720}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Before (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <OptimizedImg
            src={block.beforeImageUrl}
            alt={block.beforeLabel}
            width={1280}
            height={720}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="absolute top-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          {block.beforeLabel}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          {block.afterLabel}
        </span>

        {/* Divider line & handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-lg"
          style={{ left: `${pos}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white text-primary shadow-xl border flex items-center justify-center">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible range input */}
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          aria-label="Poređenje pre i posle"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}

// 8. Video Embed (Elementor Pro)
function toEmbedUrl(raw: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export function RenderVideoEmbed({
  block,
  radiusClass,
  shadowClass,
}: {
  block: VideoEmbedVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const embedUrl = toEmbedUrl(block.videoUrl);
  const ratioClass =
    block.aspectRatio === "4/3"
      ? "aspect-[4/3]"
      : block.aspectRatio === "21/9"
      ? "aspect-[21/9]"
      : "aspect-video";

  return (
    <div className="space-y-6">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <figure className="space-y-2">
        <div className={cn("overflow-hidden border bg-black", ratioClass, radiusClass, shadowClass)}>
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={block.title || "Video"}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-white/70 p-6 text-center">
              <Play className="h-10 w-10" />
              <p className="text-sm">Unesite validan YouTube ili Vimeo link u podešavanjima.</p>
            </div>
          )}
        </div>
        {block.caption && (
          <figcaption className="text-xs text-center text-muted-foreground">
            {block.caption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}

// 9. Interactive Vertical Timeline (Crocoblock / Essential Addons)
export function RenderTimeline({
  block,
  radiusClass,
  shadowClass,
}: {
  block: TimelineVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  return (
    <div className="space-y-8">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <ol className="relative border-s-2 border-accent/30 ms-3 sm:ms-4 space-y-6">
        {block.items.map((item) => (
          <li key={item.id} className="ms-6 sm:ms-8">
            <span className="absolute -start-[9px] flex h-4 w-4 items-center justify-center rounded-full bg-accent ring-4 ring-background" />
            <div
              className={cn(
                "border bg-card text-card-foreground p-5 space-y-1.5",
                radiusClass,
                shadowClass
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-caps text-accent tabular-nums">{item.timeOrDate}</span>
                {item.badge && (
                  <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    {item.badge}
                  </span>
                )}
              </div>
              <h3 className="text-h4">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// 10. Google Maps Embed
export function RenderMapEmbed({
  block,
  radiusClass,
  shadowClass,
}: {
  block: MapEmbedVisualBlock;
  radiusClass: string;
  shadowClass: string;
}) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(block.query || "Šumadija sajam Kragujevac")}&output=embed`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(block.query || "Šumadija sajam Kragujevac")}`;

  return (
    <div className="space-y-6">
      {(block.title || block.subtitle) && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          {block.title && <h2 className="text-h2">{block.title}</h2>}
          {block.subtitle && (
            <p className="text-sm sm:text-base text-muted-foreground">{block.subtitle}</p>
          )}
        </div>
      )}

      <div className={cn("relative overflow-hidden border bg-muted", block.height || "h-96", radiusClass, shadowClass)}>
        <iframe
          title={block.title || "Mapa lokacije"}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
        {block.showAddressCard && block.address && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs rounded-xl border bg-background/95 backdrop-blur-xs p-4 shadow-lg space-y-2">
            <p className="flex items-start gap-2 text-xs font-medium text-foreground">
              <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <span>{block.address}</span>
            </p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              Otvori u Google Mapama
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
