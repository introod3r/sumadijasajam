import { supabase } from "@/integrations/supabase/client";

export type AccreditationType = "MEDIA" | "B2B" | "VIP" | "DELEGATION";
export type AccreditationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface VisitorAccreditation {
  id: string;
  event_id: string | null;
  event_title: string;
  type: AccreditationType;
  full_name: string;
  email: string;
  phone: string;
  company_or_media: string;
  job_title: string | null;
  press_card_number: string | null;
  notes: string | null;
  status: AccreditationStatus;
  qr_code_token: string;
  created_at: string;
  updated_at: string;
}

export type CreateAccreditationInput = Omit<
  VisitorAccreditation,
  "id" | "created_at" | "updated_at" | "qr_code_token" | "status"
> & {
  status?: AccreditationStatus;
};

function generateQrToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let token = "SS-";
  for (let i = 0; i < 8; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export async function submitAccreditation(
  input: CreateAccreditationInput
): Promise<{ data: VisitorAccreditation | null; error: Error | null }> {
  try {
    const token = generateQrToken();

    const { data, error } = await supabase
      .from("visitor_accreditations")
      .insert([
        {
          event_id: input.event_id || null,
          event_title: input.event_title,
          type: input.type || "MEDIA",
          full_name: input.full_name,
          email: input.email,
          phone: input.phone,
          company_or_media: input.company_or_media,
          job_title: input.job_title || null,
          press_card_number: input.press_card_number || null,
          notes: input.notes || null,
          status: input.status || "APPROVED",
          qr_code_token: token,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { data: data as VisitorAccreditation, error: null };
  } catch (err: any) {
    console.error("Error submitting accreditation:", err);
    return { data: null, error: err };
  }
}

export async function getAccreditations(filters?: {
  type?: string;
  status?: string;
  search?: string;
}): Promise<VisitorAccreditation[]> {
  try {
    let query = supabase
      .from("visitor_accreditations")
      .select("*")
      .order("created_at", { ascending: false });

    if (filters?.type && filters.type !== "ALL") {
      query = query.eq("type", filters.type);
    }
    if (filters?.status && filters.status !== "ALL") {
      query = query.eq("status", filters.status);
    }
    if (filters?.search) {
      const term = `%${filters.search}%`;
      query = query.or(`full_name.ilike.${term},email.ilike.${term},company_or_media.ilike.${term},qr_code_token.ilike.${term}`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as VisitorAccreditation[];
  } catch (err) {
    console.error("Error fetching accreditations:", err);
    return [];
  }
}

export async function getAccreditationByToken(token: string): Promise<VisitorAccreditation | null> {
  try {
    const { data, error } = await supabase
      .from("visitor_accreditations")
      .select("*")
      .eq("qr_code_token", token)
      .single();

    if (error) throw error;
    return data as VisitorAccreditation;
  } catch (err) {
    console.error("Error fetching accreditation by token:", err);
    return null;
  }
}

export async function updateAccreditationStatus(
  id: string,
  status: AccreditationStatus
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from("visitor_accreditations")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err };
  }
}
