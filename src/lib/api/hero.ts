import { supabase } from "@/integrations/supabase/client";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, longDateRange } from "@/lib/format";

export interface HeroCampaign {
  id: string;
  is_active: boolean;
  auto_from_calendar?: boolean;
  image_id: string | null;
  created_at: string;
  badge?: string;
  subtitle?: string;
  title: string;
  description?: string;
  primary_button_text?: string;
  primary_button_link?: string;
  secondary_button_text?: string;
  secondary_button_link?: string;
  fact_1_label?: string;
  fact_1_value?: string;
  fact_2_label?: string;
  fact_2_value?: string;
  fact_3_label?: string;
  fact_3_value?: string;
  fact_4_label?: string;
  fact_4_value?: string;
  eventSlug?: string;
  startDate?: string;
  endDate?: string;
  eventStatus?: FairEvent["status"];
}

function transformHero(row: any): HeroCampaign {
  const t = row.hero_campaign_translations?.[0] || {};
  return {
    id: row.id,
    is_active: row.is_active,
    auto_from_calendar: Boolean(row.auto_from_calendar),
    image_id: row.image_id,
    created_at: row.created_at,
    badge: t.badge,
    subtitle: t.subtitle,
    title: t.title || "Bez naslova",
    description: t.description,
    primary_button_text: t.primary_button_text,
    primary_button_link: t.primary_button_link,
    secondary_button_text: t.secondary_button_text,
    secondary_button_link: t.secondary_button_link,
    fact_1_label: t.fact_1_label,
    fact_1_value: t.fact_1_value,
    fact_2_label: t.fact_2_label,
    fact_2_value: t.fact_2_value,
    fact_3_label: t.fact_3_label,
    fact_3_value: t.fact_3_value,
    fact_4_label: t.fact_4_label,
    fact_4_value: t.fact_4_value,
  };
}

export async function getActiveHero(languageCode: string = "sr-Latn"): Promise<HeroCampaign | null> {
  const { data, error } = await supabase
    .from("hero_campaigns")
    .select(`
      id, is_active, auto_from_calendar, image_id, created_at,
      hero_campaign_translations!inner(*)
    `)
    .eq("is_active", true)
    .eq("hero_campaign_translations.language_code", languageCode)
    .limit(1)
    .maybeSingle();

  if (error) {
    if (error.code !== "PGRST116") {
      console.error("Error fetching active hero:", error);
    }
    return null;
  }

  return transformHero(data);
}

/**
 * Merges active CMS Hero Campaign with the next upcoming fair from the calendar
 * when `auto_from_calendar` is enabled (or when no active CMS campaign exists).
 * Admin-configured CTA labels and badge remain editable at all times.
 */
export function resolveHeroCampaignWithEvent(
  campaign: HeroCampaign | null,
  nextEvent?: FairEvent
): HeroCampaign | null {
  if (!campaign && !nextEvent) return null;

  if (!campaign && nextEvent) {
    return {
      id: `calendar-${nextEvent.id}`,
      is_active: true,
      auto_from_calendar: true,
      image_id: nextEvent.image || null,
      created_at: new Date().toISOString(),
      badge: nextEvent.status === "u-toku" ? "U TOKU" : "SLEDEĆA MANIFESTACIJA",
      subtitle: CATEGORY_LABELS[nextEvent.category] || "Sajamski program",
      title: nextEvent.title,
      description: nextEvent.excerpt,
      primary_button_text: "Postanite izlagač",
      primary_button_link: "/izlagaci/prijava",
      secondary_button_text: "Detalji manifestacije",
      secondary_button_link: `/dogadjaji/${nextEvent.slug}`,
      fact_1_label: "Termin",
      fact_1_value: nextEvent.dateConfirmed
        ? longDateRange(nextEvent.startDate, nextEvent.endDate)
        : "Termin u najavi",
      fact_2_label: "Prostor",
      fact_2_value: nextEvent.hall || "Hala Šumadija sajma",
      fact_3_label: "Lokacija",
      fact_3_value: nextEvent.location || "Šumadija sajam, Kragujevac",
      fact_4_label: "Organizator",
      fact_4_value: nextEvent.organizer || "Šumadija sajam",
      eventSlug: nextEvent.slug,
      startDate: nextEvent.startDate,
      endDate: nextEvent.endDate,
      eventStatus: nextEvent.status,
    };
  }

  if (!campaign) return null;

  if (campaign.auto_from_calendar && nextEvent) {
    return {
      ...campaign,
      image_id: nextEvent.image || campaign.image_id,
      badge:
        campaign.badge?.trim() ||
        (nextEvent.status === "u-toku" ? "U TOKU" : "SLEDEĆA MANIFESTACIJA"),
      subtitle: CATEGORY_LABELS[nextEvent.category] || campaign.subtitle,
      title: nextEvent.title,
      description: nextEvent.excerpt || campaign.description,
      primary_button_text: campaign.primary_button_text?.trim() || "Postanite izlagač",
      primary_button_link: campaign.primary_button_link?.trim() || "/izlagaci/prijava",
      secondary_button_text: campaign.secondary_button_text?.trim() || "Detalji manifestacije",
      secondary_button_link: `/dogadjaji/${nextEvent.slug}`,
      fact_1_label: campaign.fact_1_label?.trim() || "Termin",
      fact_1_value: nextEvent.dateConfirmed
        ? longDateRange(nextEvent.startDate, nextEvent.endDate)
        : "Termin u najavi",
      fact_2_label: campaign.fact_2_label?.trim() || "Prostor",
      fact_2_value: nextEvent.hall || campaign.fact_2_value || "Hala Šumadija sajma",
      fact_3_label: campaign.fact_3_label?.trim() || "Lokacija",
      fact_3_value: nextEvent.location || campaign.fact_3_value || "Šumadija sajam, Kragujevac",
      fact_4_label: campaign.fact_4_label?.trim() || "Organizator",
      fact_4_value: nextEvent.organizer || campaign.fact_4_value || "Šumadija sajam",
      eventSlug: nextEvent.slug,
      startDate: nextEvent.startDate,
      endDate: nextEvent.endDate,
      eventStatus: nextEvent.status,
    };
  }

  return campaign;
}

// ADMIN API

export interface CmsHeroCampaign {
  id: string;
  is_active: boolean;
  auto_from_calendar?: boolean;
  image_id: string | null;
  created_at: string;
}

export interface CmsHeroCampaignTranslation {
  id?: string;
  campaign_id: string;
  language_code: string;
  badge: string;
  subtitle: string;
  title: string;
  description: string;
  primary_button_text: string;
  primary_button_link: string;
  secondary_button_text: string;
  secondary_button_link: string;
  fact_1_label: string;
  fact_1_value: string;
  fact_2_label: string;
  fact_2_value: string;
  fact_3_label: string;
  fact_3_value: string;
  fact_4_label: string;
  fact_4_value: string;
}

export type HeroCampaignWithTranslation = CmsHeroCampaign & {
  translation: CmsHeroCampaignTranslation | null;
};

export async function getAdminHeroesList(languageCode: string = "sr-Latn"): Promise<HeroCampaignWithTranslation[]> {
  const { data, error } = await supabase
    .from("hero_campaigns")
    .select(`
      *,
      translations:hero_campaign_translations(*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching admin heroes:", error);
    return [];
  }

  return data.map((item: any) => {
    let translation = item.translations.find((t: any) => t.language_code === languageCode);
    if (!translation && item.translations.length > 0) {
      translation = item.translations[0];
    }
    
    return {
      ...item,
      translations: undefined,
      translation: translation || null,
    };
  });
}

export async function getAdminHeroById(id: string, languageCode: string = "sr-Latn"): Promise<HeroCampaignWithTranslation | null> {
  const { data: item, error } = await supabase
    .from("hero_campaigns")
    .select(`
      *,
      translations:hero_campaign_translations(*)
    `)
    .eq("id", id)
    .maybeSingle();

  if (error || !item) {
    console.error("Error fetching admin hero item:", error);
    return null;
  }

  let translation = item.translations.find((t: any) => t.language_code === languageCode);
  
  if (!translation) {
    translation = {
      campaign_id: id,
      language_code: languageCode,
      title: "",
      subtitle: "",
      badge: "",
      description: "",
      primary_button_text: "",
      primary_button_link: "",
      secondary_button_text: "",
      secondary_button_link: "",
      fact_1_label: "", fact_1_value: "",
      fact_2_label: "", fact_2_value: "",
      fact_3_label: "", fact_3_value: "",
      fact_4_label: "", fact_4_value: "",
    };
  }

  return {
    ...item,
    translations: undefined,
    translation: translation,
  };
}

export async function createAdminHero(
  title: string, 
  languageCode: string = "sr-Latn",
  initialBadge?: string
) {
  const { data: item, error: itemError } = await supabase
    .from("hero_campaigns")
    .insert({ is_active: false })
    .select()
    .single();

  if (itemError || !item) {
    console.error("Error creating hero campaign core:", itemError);
    return { data: null, error: itemError };
  }

  const { data: translation, error: transError } = await supabase
    .from("hero_campaign_translations")
    .insert({
      campaign_id: item.id,
      language_code: languageCode,
      title: title,
      ...(initialBadge ? { badge: initialBadge } : {}),
    })
    .select()
    .single();

  if (transError) {
    console.error("Error creating hero campaign translation:", transError);
  }

  return { data: { ...item, translation }, error: transError };
}

export async function updateAdminHero(
  id: string,
  coreData: Partial<CmsHeroCampaign>,
  translationData: Partial<CmsHeroCampaignTranslation>
) {
  // 1. Update Core
  const coreUpdatePayload: Record<string, unknown> = {};
  if (coreData.is_active !== undefined) coreUpdatePayload.is_active = coreData.is_active;
  if (coreData.auto_from_calendar !== undefined) coreUpdatePayload.auto_from_calendar = coreData.auto_from_calendar;
  if (coreData.image_id !== undefined) coreUpdatePayload.image_id = coreData.image_id;

  if (Object.keys(coreUpdatePayload).length > 0) {
    // If setting active, deactivate others first
    if (coreData.is_active === true) {
      const { error: deactivateError } = await supabase
        .from("hero_campaigns")
        .update({ is_active: false })
        .neq("id", id);
      if (deactivateError) return { error: deactivateError };
    }

    const { error: coreError } = await supabase
      .from("hero_campaigns")
      .update(coreUpdatePayload)
      .eq("id", id);

    if (coreError) return { error: coreError };
  }

  // Skip translation write if only metadata/language_code was supplied or empty object
  const targetLang = translationData.language_code || "sr-Latn";
  const transFields: Record<string, unknown> = {};
  const updatableKeys = [
    "title",
    "subtitle",
    "badge",
    "description",
    "primary_button_text",
    "primary_button_link",
    "secondary_button_text",
    "secondary_button_link",
    "fact_1_label",
    "fact_1_value",
    "fact_2_label",
    "fact_2_value",
    "fact_3_label",
    "fact_3_value",
    "fact_4_label",
    "fact_4_value",
  ] as const;

  for (const key of updatableKeys) {
    if (translationData[key] !== undefined) {
      transFields[key] = translationData[key];
    }
  }

  if (Object.keys(transFields).length === 0) {
    return { error: null };
  }

  // 2. Update/Insert Translation
  const { data: existing, error: lookupError } = await supabase
    .from("hero_campaign_translations")
    .select("id")
    .eq("campaign_id", id)
    .eq("language_code", targetLang)
    .maybeSingle();

  if (lookupError) return { error: lookupError };

  if (existing) {
    const { error: transError } = await supabase
      .from("hero_campaign_translations")
      .update(transFields)
      .eq("id", existing.id);
    return { error: transError };
  } else {
    const { error: transError } = await supabase
      .from("hero_campaign_translations")
      .insert({
        campaign_id: id,
        language_code: targetLang,
        title: translationData.title || "Bez naslova",
        ...transFields,
      });
    return { error: transError };
  }
}

export async function deleteAdminHero(id: string) {
  return await supabase.from("hero_campaigns").delete().eq("id", id);
}

export async function setActiveHero(id: string) {
  // Deactivate all first
  await supabase.from("hero_campaigns").update({ is_active: false }).neq("id", id);
  // Activate selected
  return await supabase.from("hero_campaigns").update({ is_active: true }).eq("id", id);
}

export type HeroSyncAction = "created" | "updated" | "noop" | "skipped_manual" | "error";

/**
 * Ensures the next upcoming calendar fair exists as a real Hero Campaign row in CMS
 * whenever auto-calendar mode is active (or no active campaign exists).
 * Preserves previous auto-calendar campaigns as inactive historical records instead of overwriting them.
 */
export async function syncAutoHeroCampaignFromEvent(
  nextEvent: FairEvent,
  options?: { force?: boolean; languageCode?: string }
): Promise<{ action: HeroSyncAction; campaign?: HeroCampaignWithTranslation; error?: Error | null }> {
  const languageCode = options?.languageCode || "sr-Latn";
  const force = Boolean(options?.force);

  try {
    const existingList = await getAdminHeroesList(languageCode);
    const active = existingList.find((c) => c.is_active) || null;

    // Respect manual pinned campaign unless user explicitly pressed "Sinhronizuj sa kalendarom"
    if (active && !active.auto_from_calendar && !force) {
      return { action: "skipped_manual", campaign: active, error: null };
    }

    const targetLink = `/dogadjaji/${nextEvent.slug}`;
    const normalizedTitle = nextEvent.title.trim().toLowerCase();
    const expectedSubtitle = CATEGORY_LABELS[nextEvent.category] || "Sajamski program";
    const expectedDateFact = nextEvent.dateConfirmed
      ? longDateRange(nextEvent.startDate, nextEvent.endDate)
      : "Termin u najavi";
    const expectedHall = nextEvent.hall || "Hala Šumadija sajma";
    const expectedLocation = nextEvent.location || "Šumadija sajam, Kragujevac";
    const expectedOrganizer = nextEvent.organizer || "Šumadija sajam";
    const expectedImage = nextEvent.image || null;

    const matching = existingList.find((c) => {
      const link = (c.translation?.secondary_button_link || "").trim();
      const title = (c.translation?.title || "").trim().toLowerCase();
      return link === targetLink || title === normalizedTitle;
    });

    if (matching) {
      const t = matching.translation;
      const isAlreadySynced =
        matching.is_active &&
        Boolean(matching.auto_from_calendar) &&
        (matching.image_id || null) === expectedImage &&
        (t?.title || "") === nextEvent.title &&
        (t?.subtitle || "") === expectedSubtitle &&
        (t?.description || "") === (nextEvent.excerpt || "") &&
        (t?.secondary_button_link || "") === targetLink &&
        (t?.fact_1_value || "") === expectedDateFact &&
        (t?.fact_2_value || "") === expectedHall;

      if (isAlreadySynced) {
        return { action: "noop", campaign: matching, error: null };
      }

      // Deactivate previous active campaign(s) while preserving their title/content
      const { error: deactErr } = await supabase
        .from("hero_campaigns")
        .update({ is_active: false, auto_from_calendar: false })
        .neq("id", matching.id)
        .or("is_active.eq.true,auto_from_calendar.eq.true");
      if (deactErr) return { action: "error", error: new Error(deactErr.message) };

      const updatePayload: Partial<CmsHeroCampaignTranslation> = {
        language_code: languageCode,
        title: nextEvent.title,
        subtitle: expectedSubtitle,
        badge:
          t?.badge?.trim() ||
          (nextEvent.status === "u-toku" ? "U TOKU" : "SLEDEĆA MANIFESTACIJA"),
        description: nextEvent.excerpt || t?.description || "",
        primary_button_text: t?.primary_button_text?.trim() || "Postanite izlagač",
        primary_button_link: t?.primary_button_link?.trim() || "/izlagaci/prijava",
        secondary_button_text: t?.secondary_button_text?.trim() || "Program manifestacije",
        secondary_button_link: targetLink,
        fact_1_label: t?.fact_1_label?.trim() || "Termin",
        fact_1_value: expectedDateFact,
        fact_2_label: t?.fact_2_label?.trim() || "Prostor",
        fact_2_value: expectedHall,
        fact_3_label: t?.fact_3_label?.trim() || "Lokacija",
        fact_3_value: expectedLocation,
        fact_4_label: t?.fact_4_label?.trim() || "Organizator",
        fact_4_value: expectedOrganizer,
      };

      const { error: updErr } = await updateAdminHero(
        matching.id,
        { is_active: true, auto_from_calendar: true, image_id: expectedImage },
        updatePayload
      );
      if (updErr) return { action: "error", error: new Error(updErr.message) };

      return { action: "updated", error: null };
    }

    // No campaign row exists yet for this upcoming fair -> create a real row & deactivate old auto row
    const { error: deactPrevErr } = await supabase
      .from("hero_campaigns")
      .update({ is_active: false, auto_from_calendar: false })
      .or("is_active.eq.true,auto_from_calendar.eq.true");
    if (deactPrevErr) return { action: "error", error: new Error(deactPrevErr.message) };

    const { data: createdCore, error: coreErr } = await supabase
      .from("hero_campaigns")
      .insert({
        is_active: true,
        auto_from_calendar: true,
        image_id: expectedImage,
      })
      .select()
      .single();

    if (coreErr || !createdCore) {
      return { action: "error", error: new Error(coreErr?.message || "Neuspešno kreiranje kampanje.") };
    }

    const { data: createdTrans, error: transErr } = await supabase
      .from("hero_campaign_translations")
      .insert({
        campaign_id: createdCore.id,
        language_code: languageCode,
        badge: nextEvent.status === "u-toku" ? "U TOKU" : "SLEDEĆA MANIFESTACIJA",
        subtitle: expectedSubtitle,
        title: nextEvent.title,
        description: nextEvent.excerpt || "",
        primary_button_text: "Postanite izlagač",
        primary_button_link: "/izlagaci/prijava",
        secondary_button_text: "Program manifestacije",
        secondary_button_link: targetLink,
        fact_1_label: "Termin",
        fact_1_value: expectedDateFact,
        fact_2_label: "Prostor",
        fact_2_value: expectedHall,
        fact_3_label: "Lokacija",
        fact_3_value: expectedLocation,
        fact_4_label: "Organizator",
        fact_4_value: expectedOrganizer,
      })
      .select()
      .single();

    if (transErr) {
      return { action: "error", error: new Error(transErr.message) };
    }

    return {
      action: "created",
      campaign: {
        ...createdCore,
        translation: createdTrans,
      },
      error: null,
    };
  } catch (err: any) {
    return { action: "error", error: err instanceof Error ? err : new Error(String(err)) };
  }
}
