import { supabase } from "@/integrations/supabase/client";

export interface Partner {
  id: string;
  name: string;
  tier: string;
  status?: "ACTIVE" | "INACTIVE" | "PENDING" | "ARCHIVED";
  link: string | null;
  logo_id: string | null;
  order_index: number;
  logo?: { storage_path: string } | null;
}

const FALLBACK_PARTNERS: Partner[] = [
  { id: "1", name: "Grad Kragujevac", tier: "Pokrovitelj", status: "ACTIVE", link: "https://kragujevac.ls.gov.rs/", logo_id: null, order_index: 0 },
  { id: "2", name: "Turistička Organizacija Kragujevac", tier: "Partner", status: "ACTIVE", link: "https://gtokg.org.rs/", logo_id: null, order_index: 1 },
  { id: "3", name: "Privredna Komora", tier: "Partner", status: "ACTIVE", link: "https://pks.rs/", logo_id: null, order_index: 2 }
];

export async function getPartners(): Promise<Partner[]> {
  const { data, error } = await supabase
    .from("partners")
    .select("*, logo:logo_id(storage_path)")
    .order("order_index", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching partners:", error);
    // Fallback to mock data if table doesn't exist yet
    return FALLBACK_PARTNERS;
  }

  return data as Partner[];
}

export async function createPartner(partner: { name: string; tier: string; link?: string; status?: string }) {
  const { data, error } = await supabase
    .from("partners")
    .insert([{
      name: partner.name,
      tier: partner.tier || "Partner",
      status: partner.status || "ACTIVE",
      link: partner.link || null,
    }])
    .select()
    .single();

  return { data, error };
}

export async function updatePartner(id: string, updates: Partial<Partner>) {
  const { data, error } = await supabase
    .from("partners")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  return { data, error };
}

export async function deletePartner(id: string) {
  const { error } = await supabase
    .from("partners")
    .delete()
    .eq("id", id);

  return { error };
}

