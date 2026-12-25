import { Link } from "@tanstack/react-router";
import { ArrowRight, Building2, Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import heroFallback from "@/assets/hero-venue.jpg";
import { Container } from "@/components/layout/Section";
import type { HeroCampaign } from "@/lib/api/hero";
import { getFullMediaUrl } from "@/lib/api/storage";

function getCountdownLabel(campaign: HeroCampaign): string | null {
  if (campaign.eventStatus === "u-toku") return "U toku";
  if (!campaign.startDate) return null;

  const start = new Date(`${campaign.startDate}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "U toku";
  if (diffDays === 1) return "Počinje sutra";
  if (diffDays < 30) return `Za ${diffDays} dana`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? "Za ~1 mesec" : `Za ${diffDays} dana`;
}

export function Hero({ campaign }: { campaign: HeroCampaign }) {
  const showcaseImage = campaign.image_id ? getFullMediaUrl(campaign.image_id) : heroFallback;
  const countdown = getCountdownLabel(campaign);

  const facts = [
    { label: campaign.fact_1_label, value: campaign.fact_1_value, icon: Calendar },
    { label: campaign.fact_2_label, value: campaign.fact_2_value, icon: Building2 },
    { label: campaign.fact_3_label, value: campaign.fact_3_value, icon: MapPin },
    { label: campaign.fact_4_label, value: campaign.fact_4_value, icon: Sparkles },
  ].filter((f): f is { label: string; value: string; icon: typeof Calendar } => Boolean(f.label && f.value));

  return (
    <section
      aria-label="Istaknuta manifestacija"
      className="relative overflow-x-clip bg-[#0C2A1E] text-white"
    >
      {/* Atmospheric blurred background image — kept purely decorative for AAA text contrast */}
      <img
        src={showcaseImage || heroFallback}
        alt=""
        aria-hidden="true"
        width={1920}
        height={1088}
        onError={(e) => {
          if (e.currentTarget.src !== heroFallback) {
            e.currentTarget.src = heroFallback;
          }
        }}
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-15 blur-md select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,138,30,0.14),transparent_55%),linear-gradient(180deg,rgba(7,26,18,0.85)_0%,rgba(12,42,30,0.94)_65%,#081F16_100%)]"
      />

      {/* Main Content — Mobile-First Editorial Grid */}
      <div className="relative z-10">
        <Container className="py-8 sm:py-12 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Showcase Visual Card — Shown cleanly without text clutter on mobile & right column on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#071B13] shadow-2xl">
                <img
                  src={showcaseImage || heroFallback}
                  alt={campaign.title}
                  width={1200}
                  height={750}
                  fetchPriority="high"
                  onError={(e) => {
                    if (e.currentTarget.src !== heroFallback) {
                      e.currentTarget.src = heroFallback;
                    }
                  }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#071B13]/85 via-transparent to-black/15"
                />
                {(campaign.fact_1_value || campaign.fact_2_value) && (
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 p-4 text-xs font-medium text-white/95">
                    {campaign.fact_1_value && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 backdrop-blur-xs border border-white/10">
                        <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden />
                        {campaign.fact_1_value}
                      </span>
                    )}
                    {campaign.fact_2_value && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 backdrop-blur-xs border border-white/10">
                        <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden />
                        {campaign.fact_2_value}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Copy & CTAs */}
            <div className="order-2 min-w-0 lg:order-1 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {campaign.badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-xs bg-accent px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-accent-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-foreground/80" aria-hidden />
                    {campaign.badge}
                  </span>
                )}
                {campaign.subtitle && (
                  <span className="rounded-xs border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/85">
                    {campaign.subtitle}
                  </span>
                )}
                {countdown && (
                  <span className="inline-flex items-center gap-1.5 rounded-xs border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                    <Clock className="h-3 w-3" aria-hidden />
                    {countdown}
                  </span>
                )}
              </div>

              <h1 className="mt-5 font-display text-[clamp(2.125rem,1.3rem+3vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.025em] text-balance text-white">
                {campaign.title}
              </h1>

              {campaign.description && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                  {campaign.description}
                </p>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {campaign.primary_button_text && (
                  <Link
                    to={(campaign.primary_button_link || "/izlagaci/prijava") as any}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xs bg-accent px-6 py-3.5 text-sm font-semibold text-accent-foreground shadow-md transition-colors hover:bg-accent/90 sm:w-auto"
                  >
                    <span>{campaign.primary_button_text}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                  </Link>
                )}
                {campaign.secondary_button_text && (
                  <Link
                    to={(campaign.secondary_button_link || "/dogadjaji") as any}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xs border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
                  >
                    {campaign.secondary_button_text}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Container>

        {/* Bottom Info Ledge */}
        {facts.length > 0 && (
          <div className="border-t border-white/10 bg-black/25 backdrop-blur-xs">
            <Container>
              <dl className="grid grid-cols-2 gap-4 py-4 sm:gap-6 sm:py-5 lg:grid-cols-4">
                {facts.map((fact) => (
                  <Ledge key={fact.label} label={fact.label} value={fact.value} Icon={fact.icon} />
                ))}
              </dl>
            </Container>
          </div>
        )}
      </div>
    </section>
  );
}

function Ledge({
  label,
  value,
  Icon,
}: {
  label: string;
  value: string;
  Icon: typeof Calendar;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-accent">
        <Icon className="h-4 w-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <dt className="label-caps text-white/55">{label}</dt>
        <dd className="mt-1 text-sm font-medium leading-snug text-white break-words">{value}</dd>
      </div>
    </div>
  );
}
