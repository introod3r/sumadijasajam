import { supabase } from "@/integrations/supabase/client";
import type { NewsArticle } from "@/data/types";
import { AnyBlockType } from "../cms/blocks";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolveMediaPaths(rows: any[]): Promise<Map<string, string>> {
  const uuidIds = rows
    .map((r) => r.image_id)
    .filter((id) => id && typeof id === "string" && UUID_REGEX.test(id));

  if (uuidIds.length === 0) return new Map();

  const { data } = await supabase
    .from("media_assets")
    .select("id, storage_path")
    .in("id", uuidIds);

  return new Map((data || []).map((m: any) => [m.id, m.storage_path]));
}

function transformNews(row: any, mediaMap?: Map<string, string>): NewsArticle {
  const t = row.news_translations?.[0] || {};
  const imagePath = (row.image_id && mediaMap?.get(row.image_id)) || row.image_id || undefined;
  
  return {
    id: row.id,
    slug: row.slug,
    title: t.title || "Bez naslova",
    excerpt: t.excerpt || "",
    body: Array.isArray(t.content_blocks) ? t.content_blocks : [],
    category: row.category as any,
    publishedAt: row.publish_date,
    image: imagePath,
    relatedEventSlug: row.related_event_slug || undefined,
    seo: t.seo_metadata
  };
}

export async function getNews(languageCode: string = 'sr-Latn', limit?: number): Promise<NewsArticle[]> {
  let query = supabase
    .from('news')
    .select(`
      id, slug, category, image_id, publish_date,
      news_translations!inner(title, excerpt, content_blocks, seo_metadata)
    `)
    .eq('news_translations.language_code', languageCode)
    .eq('news_translations.status', 'PUBLISHED')
    .order('publish_date', { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching news:", error);
    return [];
  }

  const mediaMap = await resolveMediaPaths(data || []);
  return (data || []).map((row) => transformNews(row, mediaMap));
}

export async function getArticleBySlug(slug: string, languageCode: string = 'sr-Latn'): Promise<NewsArticle | undefined> {
  const { data, error } = await supabase
    .from('news')
    .select(`
      id, slug, category, image_id, publish_date,
      news_translations!inner(title, excerpt, content_blocks, seo_metadata)
    `)
    .eq('slug', slug)
    .eq('news_translations.language_code', languageCode)
    .eq('news_translations.status', 'PUBLISHED')
    .single();

  if (error) {
    if (error.code !== 'PGRST116') {
      console.error("Error fetching news by slug:", error);
    }
    return undefined;
  }

  const mediaMap = data?.image_id ? await resolveMediaPaths([data]) : undefined;
  return transformNews(data, mediaMap);
}


// --- ADMIN API ---

export interface CmsNews {
  id: string;
  slug: string;
  category: string | null;
  featured: boolean;
  image_id: string | null;
  publish_date: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  image?: {
    storage_path: string;
  } | null;
}

export interface CmsNewsTranslation {
  id: string;
  news_id: string;
  language_code: string;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";
  title: string;
  excerpt: string | null;
  content_blocks: AnyBlockType[];
  seo_metadata: any;
  published_at: string | null;
}

export type NewsWithTranslation = CmsNews & {
  translation: CmsNewsTranslation | null;
};

// Fetch all news (with main translation metadata only — omits heavy content_blocks JSONB for fast CMS list loads)
export async function getAdminNewsList(languageCode: string = "sr-Latn"): Promise<NewsWithTranslation[]> {
  const { data, error } = await supabase
    .from("news")
    .select(`
      id, slug, category, featured, image_id, publish_date, created_at, updated_at, created_by,
      translations:news_translations(id, news_id, language_code, status, title, excerpt, seo_metadata, published_at)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching admin news:", error);
    return [];
  }

  const mediaMap = await resolveMediaPaths(data || []);

  return data.map((newsItem: any) => {
    let translation = newsItem.translations.find((t: any) => t.language_code === languageCode);
    if (!translation && newsItem.translations.length > 0) {
      translation = newsItem.translations[0];
    }
    
    const resolvedPath = (newsItem.image_id && mediaMap.get(newsItem.image_id)) || newsItem.image_id || null;

    return {
      ...newsItem,
      translations: undefined, // remove raw
      translation: translation || null,
      image: resolvedPath ? { storage_path: resolvedPath } : null,
    };
  });
}

// Fetch a single news article by ID
export async function getAdminNewsById(id: string, languageCode: string = "sr-Latn"): Promise<NewsWithTranslation | null> {
  const { data: newsItem, error } = await supabase
    .from("news")
    .select(`
      *,
      translations:news_translations(*)
    `)
    .eq("id", id)
    .single();

  if (error || !newsItem) {
    console.error("Error fetching admin news item:", error);
    return null;
  }

  let translation = newsItem.translations.find((t: any) => t.language_code === languageCode);
  
  if (!translation) {
    translation = {
      news_id: id,
      language_code: languageCode,
      title: "",
      excerpt: "",
      status: "DRAFT",
      content_blocks: [],
      seo_metadata: null,
    };
  }

  const mediaMap = newsItem.image_id ? await resolveMediaPaths([newsItem]) : undefined;
  const resolvedPath = (newsItem.image_id && mediaMap?.get(newsItem.image_id)) || newsItem.image_id || null;

  return {
    ...newsItem,
    translations: undefined,
    translation: translation,
    image: resolvedPath ? { storage_path: resolvedPath } : null,
  };
}

// Update news core and its translation
export async function updateAdminNews(
  newsId: string,
  coreData: Partial<CmsNews>,
  translationData: Partial<CmsNewsTranslation>
) {
  // 1. Update Core
  if (Object.keys(coreData).length > 0) {
    const { error: coreError } = await supabase
      .from("news")
      .update({
        ...(coreData.slug !== undefined && { slug: coreData.slug }),
        ...(coreData.category !== undefined && { category: coreData.category }),
        ...(coreData.featured !== undefined && { featured: coreData.featured }),
        ...(coreData.publish_date !== undefined && { publish_date: coreData.publish_date }),
        ...(coreData.image_id !== undefined && { image_id: coreData.image_id }),
      })
      .eq("id", newsId);
      
    if (coreError) {
      return { error: coreError };
    }
  }

  // 2. Update/Insert Translation
  const targetLang = translationData.language_code || "sr-Latn";
  const transFields: Record<string, unknown> = {};
  if (translationData.title !== undefined) transFields.title = translationData.title;
  if (translationData.excerpt !== undefined) transFields.excerpt = translationData.excerpt;
  if (translationData.status !== undefined) transFields.status = translationData.status;
  if (translationData.content_blocks !== undefined) transFields.content_blocks = translationData.content_blocks;
  if (translationData.seo_metadata !== undefined) transFields.seo_metadata = translationData.seo_metadata;

  if (Object.keys(transFields).length === 0) {
    return { error: null };
  }

  const { data: existing, error: lookupError } = await supabase
    .from("news_translations")
    .select("id")
    .eq("news_id", newsId)
    .eq("language_code", targetLang)
    .maybeSingle();

  if (lookupError) {
    return { error: lookupError };
  }

  if (existing) {
    const { error: transError } = await supabase
      .from("news_translations")
      .update(transFields)
      .eq("id", existing.id);
    return { error: transError };
  } else {
    const { error: transError } = await supabase
      .from("news_translations")
      .insert({
        news_id: newsId,
        language_code: targetLang,
        title: translationData.title || "Bez naslova",
        content_blocks: translationData.content_blocks || [],
        ...transFields,
      });
    return { error: transError };
  }
}

// Quick update status for news
export async function updateAdminNewsStatus(
  newsId: string,
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED",
  languageCode: string = "sr-Latn"
) {
  return await updateAdminNews(newsId, {}, {
    language_code: languageCode,
    status,
  });
}

// Quick update category for news
export async function updateAdminNewsCategory(
  newsId: string,
  category: string,
) {
  return await updateAdminNews(newsId, { category }, {});
}

// Create a new news article entirely
export async function createAdminNews(
  slug: string, 
  title: string, 
  category: string = "Vesti",
  languageCode: string = "sr-Latn"
) {
  const { data: newsItem, error: newsError } = await supabase
    .from("news")
    .insert({ 
      slug, 
      category,
      publish_date: new Date().toISOString() 
    })
    .select()
    .single();

  if (newsError || !newsItem) {
    return { data: null, error: newsError };
  }

  const { data: translation, error: transError } = await supabase
    .from("news_translations")
    .insert({
      news_id: newsItem.id,
      language_code: languageCode,
      title: title,
      status: "DRAFT",
      content_blocks: [],
      seo_metadata: { category },
    })
    .select()
    .single();

  return { data: { ...newsItem, translation }, error: transError };
}
