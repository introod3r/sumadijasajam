import { supabase } from "@/integrations/supabase/client";
import { AnyBlockType } from "../cms/blocks";

export interface CmsPage {
  id: string;
  slug: string;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface CmsPageTranslation {
  id: string;
  page_id: string;
  language_code: string;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";
  title: string;
  seo_metadata: any;
  blocks: AnyBlockType[];
  published_at: string | null;
}

export type PageWithTranslation = CmsPage & {
  translation: CmsPageTranslation | null;
};

export const EXHIBITOR_PAGE_SLUGS = [
  "uredjenje",
  "oprema",
  "prikljucci",
  "av-oprema",
  "bezbednost",
  "parking",
  "logistika",
  "reklame",
  "ocenjivanje",
  "promo-materijali",
];

export function getPagePublicUrl(slug: string): string {
  if (EXHIBITOR_PAGE_SLUGS.includes(slug)) return `/izlagaci/${slug}`;
  if (slug === "prostor-zakup") return "/prostor/zakup";
  if (slug === "posetioci-faq") return "/posetioci/faq";
  if (slug === "posetioci-lokacija") return "/posetioci/lokacija";
  if (slug === "posetioci-akreditacija") return "/posetioci/akreditacija";
  if (slug === "izlagaci-prijava") return "/izlagaci/prijava";
  return `/${slug}`;
}

// Fetch all pages (metadata only — omits heavy blocks JSONB for fast CMS list loads)
export async function getPages(languageCode: string = "sr-Latn"): Promise<PageWithTranslation[]> {
  const { data, error } = await supabase
    .from("pages")
    .select(`
      id, slug, created_at, updated_at, created_by,
      translations:page_translations(id, page_id, language_code, status, title, seo_metadata, published_at)
    `);

  if (error) {
    console.error("Error fetching pages:", error);
    return [];
  }

  return data.map((page: any) => {
    // Find the requested translation, or fallback to the first one available
    let translation = page.translations.find((t: any) => t.language_code === languageCode);
    if (!translation && page.translations.length > 0) {
      translation = page.translations[0];
    }
    
    return {
      id: page.id,
      slug: page.slug,
      created_at: page.created_at,
      updated_at: page.updated_at,
      created_by: page.created_by,
      translation: translation || null,
    };
  });
}

export async function getPageById(id: string, languageCode: string = "sr-Latn"): Promise<PageWithTranslation | null> {
  const { data, error } = await supabase
    .from("pages")
    .select(`
      *,
      translations:page_translations(*)
    `)
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching page by ID:", error);
    return null;
  }

  return mapSinglePage(data, languageCode);
}

// Fetch a single page by slug
export async function getPageBySlug(slug: string, languageCode: string = "sr-Latn"): Promise<PageWithTranslation | null> {
  const { data, error } = await supabase
    .from("pages")
    .select(`
      *,
      translations:page_translations(*)
    `)
    .eq("slug", slug)
    .single();

  if (error) {
    console.error("Error fetching page by slug:", error);
    return null;
  }

  return mapSinglePage(data, languageCode);
}

// Helper to map single page
function mapSinglePage(page: any, languageCode: string): PageWithTranslation {
  let translation = page.translations.find((t: any) => t.language_code === languageCode);
  if (!translation) {
    translation = {
      page_id: page.id,
      language_code: languageCode,
      title: "",
      status: "DRAFT",
      blocks: [],
      seo_metadata: null,
    };
  }
  
  return {
    id: page.id,
    slug: page.slug,
    created_at: page.created_at,
    updated_at: page.updated_at,
    created_by: page.created_by,
    translation: translation,
  };
}

// Update or create a page translation
export async function updatePageTranslation(
  pageId: string, 
  translation: Partial<CmsPageTranslation>
) {
  // Try to find if it exists
  const { data: existing } = await supabase
    .from("page_translations")
    .select("id, seo_metadata")
    .eq("page_id", pageId)
    .eq("language_code", translation.language_code || "sr-Latn")
    .single();

  if (existing) {
    // Merge seo_metadata if provided
    const mergedSeo = translation.seo_metadata !== undefined 
      ? { ...(existing.seo_metadata || {}), ...translation.seo_metadata }
      : existing.seo_metadata;

    return await supabase
      .from("page_translations")
      .update({
        ...(translation.title !== undefined && { title: translation.title }),
        ...(translation.status !== undefined && { 
          status: translation.status,
          published_at: translation.status === "PUBLISHED" ? new Date().toISOString() : null
        }),
        ...(translation.blocks !== undefined && { blocks: translation.blocks }),
        ...(translation.seo_metadata !== undefined && { seo_metadata: mergedSeo }),
      })
      .eq("id", existing.id);
  } else {
    // Insert
    return await supabase
      .from("page_translations")
      .insert({
        page_id: pageId,
        language_code: translation.language_code || "sr-Latn",
        title: translation.title || "Bez naslova",
        status: translation.status || "DRAFT",
        published_at: translation.status === "PUBLISHED" ? new Date().toISOString() : null,
        blocks: translation.blocks || [],
        seo_metadata: translation.seo_metadata || {},
      });
  }
}

// Quick update status for a page translation
export async function updatePageStatus(
  pageId: string,
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED",
  languageCode: string = "sr-Latn"
) {
  return await updatePageTranslation(pageId, {
    language_code: languageCode,
    status,
  });
}

// Quick update category for a page translation
export async function updatePageCategory(
  pageId: string,
  category: string,
  languageCode: string = "sr-Latn"
) {
  return await updatePageTranslation(pageId, {
    language_code: languageCode,
    seo_metadata: { category },
  });
}

// Create a new page entirely
export async function createPage(
  slug: string, 
  title: string, 
  category: string = "", 
  languageCode: string = "sr-Latn"
) {
  // 1. Insert into pages
  const { data: page, error: pageError } = await supabase
    .from("pages")
    .insert({ slug })
    .select()
    .single();

  if (pageError || !page) {
    return { data: null, error: pageError };
  }

  // 2. Insert into page_translations with category in seo_metadata
  const { data: translation, error: transError } = await supabase
    .from("page_translations")
    .insert({
      page_id: page.id,
      language_code: languageCode,
      title: title,
      status: "DRAFT",
      blocks: [],
      seo_metadata: category ? { category } : {},
    })
    .select()
    .single();

  return { data: { ...page, translation }, error: transError };
}
