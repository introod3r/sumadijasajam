import { supabase } from "@/integrations/supabase/client";

export interface PublicDocument {
  id: string;
  title: string;
  category: "Javne nabavke" | "Javni pozivi" | "Javne licitacije" | "Finansijski izveštaji" | "Pravna akta i rešenja" | string;
  publication_date: string;
  file_url: string;
  file_size?: string | null;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export const DOCUMENT_CATEGORIES = [
  "Sve kategorije",
  "Javne nabavke",
  "Javni pozivi",
  "Javne licitacije",
  "Finansijski izveštaji",
  "Pravna akta i rešenja",
  "Prijave i obrasci za izlagače",
] as const;

/**
 * Fetch all public documents with optional category and search filters
 */
export async function getPublicDocuments(options?: {
  category?: string;
  search?: string;
  onlyActive?: boolean;
}): Promise<PublicDocument[]> {
  try {
    let query = supabase
      .from("public_documents")
      .select("*")
      .order("publication_date", { ascending: false });

    if (options?.onlyActive !== false) {
      query = query.eq("is_active", true);
    }

    if (options?.category && options.category !== "Sve kategorije" && options.category !== "all") {
      query = query.eq("category", options.category);
    }

    if (options?.search && options.search.trim()) {
      query = query.ilike("title", `%${options.search.trim()}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Error fetching public documents:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Failed to load public documents:", err);
    return [];
  }
}

/**
 * Create a new public document entry (CMS)
 */
export async function createPublicDocument(payload: Omit<PublicDocument, "id" | "created_at" | "updated_at">) {
  return await supabase
    .from("public_documents")
    .insert(payload)
    .select()
    .single();
}

/**
 * Update an existing public document (CMS)
 */
export async function updatePublicDocument(id: string, payload: Partial<PublicDocument>) {
  return await supabase
    .from("public_documents")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();
}

/**
 * Delete a public document (CMS)
 */
export async function deletePublicDocument(id: string) {
  return await supabase
    .from("public_documents")
    .delete()
    .eq("id", id);
}
