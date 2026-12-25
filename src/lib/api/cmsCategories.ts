import { supabase } from "@/integrations/supabase/client";

export type CmsCategoryScope = "page" | "event" | "news" | "hero" | "partner" | "gallery";

const STORAGE_KEYS: Record<CmsCategoryScope, string> = {
  page: "cms_page_categories",
  event: "cms_event_categories",
  news: "cms_news_categories",
  hero: "cms_hero_categories",
  partner: "cms_partner_categories",
  gallery: "cms_gallery_categories",
};

export async function getCmsCategories(
  scope: CmsCategoryScope,
  defaults: string[]
): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from("cms_categories")
      .select("name, sort_order")
      .eq("scope", scope)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (!error && data) {
      const names = data.map((row: any) => String(row.name)).filter(Boolean);
      if (names.length > 0) {
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEYS[scope], JSON.stringify(names));
          } catch {
            // ignore storage quota errors
          }
        }
        return names;
      }
    }
  } catch (err) {
    console.warn(`cms_categories fetch fallback (${scope}):`, err);
  }

  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS[scope]);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore invalid JSON
    }
  }
  return defaults;
}

export async function addCmsCategory(
  scope: CmsCategoryScope,
  name: string,
  sortOrder: number = 99
): Promise<{ error: Error | null }> {
  const trimmed = name.trim();
  if (!trimmed) return { error: new Error("Naziv kategorije je obavezan.") };

  try {
    const { error } = await supabase.from("cms_categories").upsert(
      { scope, name: trimmed, sort_order: sortOrder },
      { onConflict: "scope,name" }
    );
    if (error) {
      console.warn(`cms_categories upsert warning (${scope}):`, error);
    }
  } catch (err) {
    console.warn(`cms_categories network warning (${scope}):`, err);
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[scope]);
      const current: string[] = raw ? JSON.parse(raw) : [];
      if (!current.includes(trimmed)) {
        localStorage.setItem(STORAGE_KEYS[scope], JSON.stringify([...current, trimmed]));
      }
    } catch {
      // ignore
    }
  }

  return { error: null };
}
