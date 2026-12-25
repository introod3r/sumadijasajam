import { supabase } from "@/integrations/supabase/client";

export type InquiryStatus = "NEW" | "IN_REVIEW" | "ANSWERED" | "ARCHIVED";

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: InquiryStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SpaceRentalInquiry {
  id: string;
  organization: string;
  contact_name: string;
  email: string;
  phone: string;
  space_slug: string;
  event_type: string;
  date_from: string;
  attendees: number | null;
  message: string | null;
  status: InquiryStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: "ACTIVE" | "UNSUBSCRIBED";
  source: string;
  created_at: string;
}

// --- Public submissions ---

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("contact_inquiries").insert({
    name: payload.name.trim(),
    email: payload.email.trim(),
    topic: payload.topic.trim(),
    message: payload.message.trim(),
    status: "NEW",
  });
  return { error: error ? new Error(error.message) : null };
}

export async function submitSpaceRentalInquiry(payload: {
  organization: string;
  contact_name: string;
  email: string;
  phone: string;
  space_slug: string;
  event_type: string;
  date_from: string;
  attendees?: string | number | null;
  message?: string | null;
}): Promise<{ error: Error | null }> {
  const parsedAttendees =
    payload.attendees !== undefined && payload.attendees !== null && String(payload.attendees).trim() !== ""
      ? Number.parseInt(String(payload.attendees), 10)
      : null;

  const { error } = await supabase.from("space_rental_inquiries").insert({
    organization: payload.organization.trim(),
    contact_name: payload.contact_name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    space_slug: payload.space_slug.trim(),
    event_type: payload.event_type.trim(),
    date_from: payload.date_from,
    attendees: Number.isFinite(parsedAttendees) ? parsedAttendees : null,
    message: payload.message?.trim() || null,
    status: "NEW",
  });
  return { error: error ? new Error(error.message) : null };
}

export async function subscribeNewsletter(
  email: string,
  source: string = "homepage"
): Promise<{ alreadySubscribed?: boolean; error: Error | null }> {
  const normalized = email.trim().toLowerCase();
  const { error } = await supabase.from("newsletter_subscribers").insert({
    email: normalized,
    status: "ACTIVE",
    source,
  });

  if (error) {
    // Postgres unique violation -> already subscribed
    if (error.code === "23505") {
      return { alreadySubscribed: true, error: null };
    }
    return { error: new Error(error.message) };
  }
  return { alreadySubscribed: false, error: null };
}

// --- CMS Admin queries ---

export async function getContactInquiries(): Promise<ContactInquiry[]> {
  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Error fetching contact_inquiries:", error);
    return [];
  }
  return (data || []) as ContactInquiry[];
}

export async function updateContactInquiry(
  id: string,
  updates: { status?: InquiryStatus; admin_notes?: string }
): Promise<{ error: Error | null }> {
  const { error } = await supabase
    .from("contact_inquiries")
    .update(updates)
    .eq("id", id);
  return { error: error ? new Error(error.message) : null };
}

export async function deleteContactInquiry(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("contact_inquiries").delete().eq("id", id);
  return { error: error ? new Error(error.message) : null };
}

export async function getSpaceRentalInquiries(): Promise<SpaceRentalInquiry[]> {
  const { data, error } = await supabase
    .from("space_rental_inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Error fetching space_rental_inquiries:", error);
    return [];
  }
  return (data || []) as SpaceRentalInquiry[];
}

export async function updateSpaceRentalInquiry(
  id: string,
  updates: { status?: InquiryStatus; admin_notes?: string }
): Promise<{ error: Error | null }> {
  const { error } = await supabase
    .from("space_rental_inquiries")
    .update(updates)
    .eq("id", id);
  return { error: error ? new Error(error.message) : null };
}

export async function deleteSpaceRentalInquiry(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("space_rental_inquiries").delete().eq("id", id);
  return { error: error ? new Error(error.message) : null };
}

export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Error fetching newsletter_subscribers:", error);
    return [];
  }
  return (data || []) as NewsletterSubscriber[];
}

export async function deleteNewsletterSubscriber(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
  return { error: error ? new Error(error.message) : null };
}

// --- CSV helper ---

export function downloadCsv(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escapeCell = (val: string | number | null | undefined) =>
    `"${String(val ?? "").replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map(escapeCell).join(",")),
  ].join("\n");

  // UTF-8 BOM so Excel opens Serbian diacritics properly
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
