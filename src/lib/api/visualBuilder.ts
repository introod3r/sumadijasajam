import { supabase } from "@/integrations/supabase/client";
import { AnyVisualBlock, SAMPLE_BUILDER_PAGE } from "@/lib/cms/visualBlocks";

const STORAGE_KEY = "visual_builder_demo_page";
const SETTINGS_KEY = "visual_builder_demo_page";

/**
 * Loads visual builder blocks from Supabase `site_settings` (shared across browsers & visitors),
 * falling back to `localStorage` and finally `SAMPLE_BUILDER_PAGE`.
 */
export async function loadVisualBuilderBlocks(): Promise<{
  blocks: AnyVisualBlock[];
  source: "supabase" | "local" | "default";
}> {
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY)
      .maybeSingle();

    if (!error && data?.value) {
      const parsed = typeof data.value === "string" ? JSON.parse(data.value) : data.value;
      const blocks = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.blocks)
        ? parsed.blocks
        : null;
      if (blocks && blocks.length >= 0) {
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
          } catch {
            // ignore quota errors
          }
        }
        return { blocks, source: "supabase" };
      }
    }
  } catch (err) {
    console.warn("Visual builder Supabase load fallback:", err);
  }

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return { blocks: parsed, source: "local" };
        }
      }
    } catch {
      // ignore parse errors
    }
  }

  return { blocks: SAMPLE_BUILDER_PAGE, source: "default" };
}

/**
 * Saves visual builder blocks to both `localStorage` and Supabase `site_settings`.
 */
export async function saveVisualBuilderBlocks(
  blocks: AnyVisualBlock[]
): Promise<{ syncedToDb: boolean; error: Error | null }> {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
    } catch {
      // ignore quota errors
    }
  }

  try {
    const { error } = await supabase.from("site_settings").upsert(
      {
        key: SETTINGS_KEY,
        value: { blocks, updatedAt: new Date().toISOString() } as any,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
    if (error) {
      return { syncedToDb: false, error: new Error(error.message) };
    }
    return { syncedToDb: true, error: null };
  } catch (err: any) {
    return { syncedToDb: false, error: err instanceof Error ? err : new Error(String(err)) };
  }
}
