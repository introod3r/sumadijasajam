import { supabase } from "@/integrations/supabase/client";

export interface PromoFileMeta {
  url: string;
  name: string;
  size: number;
  type: string;
  category?: "logo" | "social" | "catalog";
  uploaded_at?: string;
}

export interface ExhibitorPromoMaterial {
  id: string;
  company_name: string;
  pib: string | null;
  contact_person: string;
  email: string;
  phone: string;
  event_id: string | null;
  event_name: string | null;
  description: string | null;
  website: string | null;
  social_instagram: string | null;
  social_facebook: string | null;
  social_linkedin: string | null;
  minio_folder: string;
  logo_file: PromoFileMeta | null;
  social_media_files: PromoFileMeta[];
  catalog_files: PromoFileMeta[];
  status: "NEW" | "IN_REVIEW" | "DOWNLOADED" | "PUBLISHED" | "ARCHIVED";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PromoMaterialSubmissionInput {
  company_name: string;
  pib?: string;
  contact_person: string;
  email: string;
  phone: string;
  event_id?: string;
  event_name?: string;
  description?: string;
  website?: string;
  social_instagram?: string;
  social_facebook?: string;
  social_linkedin?: string;
  minio_folder: string;
  logo_file?: PromoFileMeta | null;
  social_media_files?: PromoFileMeta[];
  catalog_files?: PromoFileMeta[];
}

export function sanitizeFolderName(name: string): string {
  const clean = name
    .toLowerCase()
    .trim()
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/đ/g, "dj")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return clean || "izlagac";
}

export async function submitPromoMaterials(
  input: PromoMaterialSubmissionInput
): Promise<{ data: ExhibitorPromoMaterial | null; error: any }> {
  try {
    const { data, error } = await supabase
      .from("exhibitor_promo_materials")
      .insert({
        company_name: input.company_name,
        pib: input.pib || null,
        contact_person: input.contact_person,
        email: input.email,
        phone: input.phone,
        event_id: input.event_id || null,
        event_name: input.event_name || null,
        description: input.description || null,
        website: input.website || null,
        social_instagram: input.social_instagram || null,
        social_facebook: input.social_facebook || null,
        social_linkedin: input.social_linkedin || null,
        minio_folder: input.minio_folder,
        logo_file: input.logo_file || null,
        social_media_files: input.social_media_files || [],
        catalog_files: input.catalog_files || [],
        status: "NEW",
      })
      .select()
      .single();

    if (error) throw error;
    return { data: data as ExhibitorPromoMaterial, error: null };
  } catch (err: any) {
    console.error("Error submitting promo materials:", err);
    return { data: null, error: err };
  }
}

export async function getPromoMaterialById(id: string): Promise<ExhibitorPromoMaterial | null> {
  try {
    const { data, error } = await supabase
      .from("exhibitor_promo_materials")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as ExhibitorPromoMaterial;
  } catch (err) {
    console.error("Error fetching promo material by id:", err);
    return null;
  }
}

export async function searchPromoMaterialsByLookup(queryStr: string): Promise<ExhibitorPromoMaterial[]> {
  try {
    const q = queryStr.trim().toLowerCase();
    if (!q) return [];

    const { data, error } = await supabase
      .from("exhibitor_promo_materials")
      .select("*")
      .or(`pib.ilike.%${q}%,email.ilike.%${q}%,company_name.ilike.%${q}%`)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []) as ExhibitorPromoMaterial[];
  } catch (err) {
    console.error("Error searching promo materials:", err);
    return [];
  }
}

export async function getPromoMaterials(
  statusFilter?: string,
  searchQuery?: string
): Promise<ExhibitorPromoMaterial[]> {
  try {
    let query = supabase
      .from("exhibitor_promo_materials")
      .select("*")
      .order("created_at", { ascending: false });

    if (statusFilter && statusFilter !== "ALL") {
      query = query.eq("status", statusFilter);
    }

    if (searchQuery && searchQuery.trim() !== "") {
      const q = searchQuery.trim();
      query = query.or(`company_name.ilike.%${q}%,contact_person.ilike.%${q}%,email.ilike.%${q}%,event_name.ilike.%${q}%,pib.ilike.%${q}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as ExhibitorPromoMaterial[];
  } catch (err) {
    console.error("Error fetching promo materials:", err);
    return [];
  }
}

export async function appendFilesToPromoMaterial(
  id: string,
  newFiles: {
    logo_file?: PromoFileMeta | null;
    social_files?: PromoFileMeta[];
    catalog_files?: PromoFileMeta[];
  }
): Promise<{ success: boolean; data: ExhibitorPromoMaterial | null; error: any }> {
  try {
    const current = await getPromoMaterialById(id);
    if (!current) throw new Error("Prijava nije pronađena");

    const updatedSocial = [...(current.social_media_files || []), ...(newFiles.social_files || [])];
    const updatedCatalog = [...(current.catalog_files || []), ...(newFiles.catalog_files || [])];
    const updatedLogo = newFiles.logo_file !== undefined ? newFiles.logo_file : current.logo_file;

    const { data, error } = await supabase
      .from("exhibitor_promo_materials")
      .update({
        logo_file: updatedLogo,
        social_media_files: updatedSocial,
        catalog_files: updatedCatalog,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data: data as ExhibitorPromoMaterial, error: null };
  } catch (err: any) {
    console.error("Error appending files:", err);
    return { success: false, data: null, error: err };
  }
}

export async function updatePromoMaterialStatus(
  id: string,
  status: string,
  adminNotes?: string
): Promise<{ success: boolean; error: any }> {
  try {
    const updatePayload: any = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (adminNotes !== undefined) {
      updatePayload.admin_notes = adminNotes;
    }

    const { error } = await supabase
      .from("exhibitor_promo_materials")
      .update(updatePayload)
      .eq("id", id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Error updating promo material status:", err);
    return { success: false, error: err };
  }
}

export async function deletePromoMaterial(id: string): Promise<{ success: boolean; error: any }> {
  try {
    const { error } = await supabase
      .from("exhibitor_promo_materials")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Error deleting promo material:", err);
    return { success: false, error: err };
  }
}
