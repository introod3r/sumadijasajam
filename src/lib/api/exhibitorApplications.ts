import { supabase } from "@/integrations/supabase/client";

export type ApplicationStatus = "NEW" | "IN_REVIEW" | "APPROVED" | "REJECTED" | "PAID" | "ARCHIVED";

export interface AdditionalEquipmentItem {
  id: string;
  name: string;
  quantity: number;
  pricePerUnit: number;
}

export interface ExhibitorApplication {
  id: string;
  event_id: string | null;
  event_slug: string | null;
  event_title: string;
  
  // Company
  company_name: string;
  pib: string;
  maticni_broj: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string;
  
  // Contact
  contact_person: string;
  email: string;
  phone: string;
  website: string | null;
  activity_description: string | null;
  
  // Space & Technical
  indoor_area_sqm: number;
  outdoor_area_sqm: number;
  stand_construction_type: string;
  electricity_needed: boolean;
  electricity_power: string | null;
  water_needed: boolean;
  internet_needed: boolean;
  additional_equipment: AdditionalEquipmentItem[];
  notes: string | null;
  
  // Financial & Management
  estimated_total: number;
  status: ApplicationStatus;
  admin_notes: string | null;
  
  created_at: string;
  updated_at: string;
}

export type CreateExhibitorApplicationInput = Omit<
  ExhibitorApplication,
  "id" | "created_at" | "updated_at" | "status" | "admin_notes"
> & {
  status?: ApplicationStatus;
  admin_notes?: string;
};

export async function submitExhibitorApplication(
  input: CreateExhibitorApplicationInput
): Promise<{ data: ExhibitorApplication | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from("exhibitor_applications")
      .insert([
        {
          event_id: input.event_id || null,
          event_slug: input.event_slug || null,
          event_title: input.event_title,
          company_name: input.company_name,
          pib: input.pib,
          maticni_broj: input.maticni_broj || null,
          address: input.address || null,
          city: input.city || null,
          postal_code: input.postal_code || null,
          country: input.country || "Srbija",
          contact_person: input.contact_person,
          email: input.email,
          phone: input.phone,
          website: input.website || null,
          activity_description: input.activity_description || null,
          indoor_area_sqm: input.indoor_area_sqm || 0,
          outdoor_area_sqm: input.outdoor_area_sqm || 0,
          stand_construction_type: input.stand_construction_type || "none",
          electricity_needed: !!input.electricity_needed,
          electricity_power: input.electricity_power || null,
          water_needed: !!input.water_needed,
          internet_needed: !!input.internet_needed,
          additional_equipment: input.additional_equipment || [],
          notes: input.notes || null,
          estimated_total: input.estimated_total || 0,
          status: "NEW",
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { data: data as ExhibitorApplication, error: null };
  } catch (err: any) {
    console.error("Error submitting exhibitor application:", err);
    return { data: null, error: err };
  }
}

export async function getExhibitorApplications(filters?: {
  status?: string;
  search?: string;
  eventSlug?: string;
}): Promise<ExhibitorApplication[]> {
  try {
    let query = supabase
      .from("exhibitor_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (filters?.status && filters.status !== "ALL") {
      query = query.eq("status", filters.status);
    }
    if (filters?.eventSlug && filters.eventSlug !== "ALL") {
      query = query.eq("event_slug", filters.eventSlug);
    }
    if (filters?.search) {
      const term = `%${filters.search}%`;
      query = query.or(`company_name.ilike.${term},pib.ilike.${term},contact_person.ilike.${term},email.ilike.${term}`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as ExhibitorApplication[];
  } catch (err) {
    console.error("Error fetching exhibitor applications:", err);
    return [];
  }
}

export async function getExhibitorApplicationById(id: string): Promise<ExhibitorApplication | null> {
  try {
    const { data, error } = await supabase
      .from("exhibitor_applications")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as ExhibitorApplication;
  } catch (err) {
    console.error("Error fetching application by ID:", err);
    return null;
  }
}

export async function updateExhibitorApplicationStatus(
  id: string,
  status: ApplicationStatus,
  adminNotes?: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const payload: any = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (adminNotes !== undefined) {
      payload.admin_notes = adminNotes;
    }

    const { error } = await supabase
      .from("exhibitor_applications")
      .update(payload)
      .eq("id", id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Error updating application status:", err);
    return { success: false, error: err };
  }
}

export async function deleteExhibitorApplication(id: string): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from("exhibitor_applications")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err };
  }
}

export function exportApplicationsToCsv(applications: ExhibitorApplication[]): void {
  if (!applications || applications.length === 0) return;

  const headers = [
    "ID",
    "Datum Prijave",
    "Sajam",
    "Kompanija",
    "PIB",
    "Matični Broj",
    "Grad",
    "Adresa",
    "Kontakt Osoba",
    "Email",
    "Telefon",
    "Kvadratura (Unutra)",
    "Kvadratura (Spolja)",
    "Tip Štanda",
    "Struja",
    "Voda",
    "Internet",
    "Procenjen Iznos (RSD)",
    "Status",
    "Napomena Admina",
  ];

  const rows = applications.map((app) => [
    `"${app.id}"`,
    `"${new Date(app.created_at).toLocaleDateString("sr-RS")}"`,
    `"${(app.event_title || "").replace(/"/g, '""')}"`,
    `"${(app.company_name || "").replace(/"/g, '""')}"`,
    `"${app.pib || ""}"`,
    `"${app.maticni_broj || ""}"`,
    `"${(app.city || "").replace(/"/g, '""')}"`,
    `"${(app.address || "").replace(/"/g, '""')}"`,
    `"${(app.contact_person || "").replace(/"/g, '""')}"`,
    `"${app.email || ""}"`,
    `"${app.phone || ""}"`,
    app.indoor_area_sqm || 0,
    app.outdoor_area_sqm || 0,
    `"${app.stand_construction_type || ""}"`,
    app.electricity_needed ? "Da" : "Ne",
    app.water_needed ? "Da" : "Ne",
    app.internet_needed ? "Da" : "Ne",
    app.estimated_total || 0,
    `"${app.status}"`,
    `"${(app.admin_notes || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `prijave_izlagaca_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
