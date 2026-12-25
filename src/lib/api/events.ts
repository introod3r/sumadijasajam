import { supabase } from "@/integrations/supabase/client";
import type { FairEvent, EventCategory } from "@/data/types";
import agriculture from "@/assets/event-agriculture.jpg";
import hallInterior from "@/assets/hall-interior.jpg";
import conferenceHall from "@/assets/conference-hall.jpg";
import venueExterior from "@/assets/hero-venue.jpg";

/**
 * Temporary image mapper until Media Assets (Phase 6) are implemented on frontend
 */
function getFallbackImage(slug: string): string {
  if (slug.includes("vencanja") || slug.includes("sport") || slug.includes("namestaj") || slug.includes("obrazovanje")) {
    return hallInterior;
  }
  if (slug.includes("hortikultura") || slug.includes("poljoprivreda")) {
    return agriculture;
  }
  if (slug.includes("knjiga") || slug.includes("inovacija") || slug.includes("invest")) {
    return conferenceHall;
  }
  return venueExterior;
}

/**
 * Transforms Supabase row into FairEvent type
 */
function transformEvent(row: any): FairEvent {
  // We assume there's exactly 1 translation since we filter by language_code
  const t = row.event_translations?.[0] || {};
  
  return {
    id: row.id, // For UI purposes, we can use DB uuid or keep the slug as ID. UI expects string id. We'll use uuid.
    slug: row.slug,
    title: t.title || "Bez naslova",
    excerpt: t.excerpt || "",
    description: Array.isArray(t.description_blocks) ? t.description_blocks : [],
    category: row.category as EventCategory,
    status: row.status as any,
    startDate: row.start_date,
    endDate: row.end_date,
    dateConfirmed: row.date_confirmed,
    location: row.location || "",
    hall: row.hall || "",
    organizer: row.organizer || "",
    image: row.image_id || getFallbackImage(row.slug),
    featured: row.featured,
    program: Array.isArray(t.program) ? t.program : [],
    exhibitors: [], // TODO: map exhibitors from event_exhibitors
    documents: Array.isArray(t.documents) ? t.documents : [],
    registrationUrl: row.slug.includes('poljoprivrede') ? '/izlagaci/prijava' : undefined,
    _translationStatus: t.status as "DRAFT" | "PUBLISHED" | "ARCHIVED" | undefined,
    seo: t.seo_metadata
  };
}

import { events as staticEvents } from "@/data/events";

export async function getEvents(languageCode: string = 'sr-Latn', includeDrafts: boolean = false): Promise<FairEvent[]> {
  try {
    let query = supabase
      .from('events')
      .select(`
        id, slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured, image_id,
        event_translations!inner(title, excerpt, description_blocks, program, documents, status, seo_metadata)
      `)
      .eq('event_translations.language_code', languageCode)
      .order('start_date', { ascending: true });

    if (!includeDrafts) {
      query = query.eq('event_translations.status', 'PUBLISHED');
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      return data.map(transformEvent);
    }
  } catch (err) {
    console.warn("Supabase getEvents fallback:", err);
  }

  return staticEvents;
}

export async function getEventBySlug(slug: string, languageCode: string = 'sr-Latn'): Promise<FairEvent | undefined> {
  try {
    const { data, error } = await supabase
      .from('events')
      .select(`
        id, slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured, image_id,
        event_translations!inner(title, excerpt, description_blocks, program, documents, seo_metadata)
      `)
      .eq('slug', slug)
      .eq('event_translations.language_code', languageCode)
      .maybeSingle();

    if (!error && data) {
      return transformEvent(data);
    }
  } catch (err) {
    console.warn("Supabase getEventBySlug fallback:", err);
  }

  return staticEvents.find((e) => e.slug === slug || e.id === slug);
}

export async function getEventById(id: string, languageCode: string = 'sr-Latn'): Promise<FairEvent | undefined> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  try {
    let query = supabase
      .from('events')
      .select(`
        id, slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured, image_id,
        event_translations!inner(title, excerpt, description_blocks, program, documents, status, seo_metadata)
      `)
      .eq('event_translations.language_code', languageCode);

    if (isUuid) {
      query = query.eq('id', id);
    } else {
      query = query.eq('slug', id);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      return transformEvent(data);
    }
  } catch (err) {
    console.warn("Supabase getEventById fallback:", err);
  }

  return staticEvents.find((e) => e.id === id || e.slug === id);
}

export async function getFeaturedEvent(languageCode: string = 'sr-Latn'): Promise<FairEvent | undefined> {
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    const { data, error } = await supabase
      .from('events')
      .select(`
        id, slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured, image_id,
        event_translations!inner(title, excerpt, description_blocks, program, documents, seo_metadata)
      `)
      .eq('featured', true)
      .eq('event_translations.language_code', languageCode)
      .eq('event_translations.status', 'PUBLISHED')
      .gte('end_date', todayStr)
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      return transformEvent(data);
    }
  } catch (err) {
    console.warn("Supabase getFeaturedEvent fallback:", err);
  }

  // Fallback to first upcoming event
  const upcoming = await getUpcomingEvents(4, languageCode);
  if (upcoming.length > 0) {
    return upcoming.find(e => e.featured) || upcoming[0];
  }

  return staticEvents.find(e => e.featured) || staticEvents[0];
}

export async function getUpcomingEvents(limit?: number, languageCode: string = 'sr-Latn'): Promise<FairEvent[]> {
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    let query = supabase
      .from('events')
      .select(`
        id, slug, category, status, start_date, end_date, date_confirmed, location, hall, organizer, featured, image_id,
        event_translations!inner(title, excerpt, description_blocks, program, documents, seo_metadata)
      `)
      .eq('event_translations.language_code', languageCode)
      .eq('event_translations.status', 'PUBLISHED')
      .neq('status', 'zavrsen')
      .gte('end_date', todayStr)
      .order('start_date', { ascending: true });
      
    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      return data.map(transformEvent);
    }
  } catch (err) {
    console.warn("Supabase getUpcomingEvents fallback:", err);
  }

  // Fallback to static events filtered by current date
  const filtered = staticEvents
    .filter((e) => e.status !== 'zavrsen' && new Date(e.endDate) >= new Date())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  return limit ? filtered.slice(0, limit) : filtered;
}

export async function updateEvent(
  id: string, 
  payload: Partial<FairEvent>, 
  languageCode: string = 'sr-Latn'
): Promise<{ error: Error | null }> {
  try {
    // 1. Update global fields in `events` table
    const globalPayload: any = {};
    if (payload.category !== undefined) globalPayload.category = payload.category;
    if (payload.status !== undefined) globalPayload.status = payload.status;
    if (payload.startDate !== undefined) globalPayload.start_date = payload.startDate;
    if (payload.endDate !== undefined) globalPayload.end_date = payload.endDate;
    if (payload.dateConfirmed !== undefined) globalPayload.date_confirmed = payload.dateConfirmed;
    if (payload.location !== undefined) globalPayload.location = payload.location;
    if (payload.hall !== undefined) globalPayload.hall = payload.hall;
    if (payload.organizer !== undefined) globalPayload.organizer = payload.organizer;
    if (payload.featured !== undefined) globalPayload.featured = payload.featured;
    if (payload.image !== undefined) globalPayload.image_id = payload.image;

    if (Object.keys(globalPayload).length > 0) {
      const { error: eventError } = await supabase
        .from('events')
        .update(globalPayload)
        .eq('id', id);
        
      if (eventError) throw eventError;
    }

    // 2. Update local fields in `event_translations`
    const localPayload: any = {};
    if (payload.title !== undefined) localPayload.title = payload.title;
    if (payload.excerpt !== undefined) localPayload.excerpt = payload.excerpt;
    if (payload.description !== undefined) localPayload.description_blocks = payload.description;
    if (payload.program !== undefined) localPayload.program = payload.program;
    if (payload.documents !== undefined) localPayload.documents = payload.documents;
    if (payload._translationStatus !== undefined) localPayload.status = payload._translationStatus;

    if (Object.keys(localPayload).length > 0) {
      const { error: transError } = await supabase
        .from('event_translations')
        .update(localPayload)
        .eq('event_id', id)
        .eq('language_code', languageCode);
        
      if (transError) throw transError;
    }

    return { error: null };
  } catch (err: any) {
    console.error("Error updating event:", err);
    return { error: err };
  }
}

export async function updateEventStatus(
  id: string,
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED",
  languageCode: string = "sr-Latn"
): Promise<{ error: Error | null }> {
  return await updateEvent(id, { _translationStatus: status as any }, languageCode);
}

export async function updateEventCategory(
  id: string,
  category: string,
  languageCode: string = "sr-Latn"
): Promise<{ error: Error | null }> {
  // Update both the enum/string in events table and seo_metadata
  const validDbCategory = ["sajam", "kongres", "izlozba", "koncert", "ostalo"].includes(category.toLowerCase())
    ? category.toLowerCase()
    : "sajam";

  return await updateEvent(id, { 
    category: validDbCategory as any,
    seo: { category }
  }, languageCode);
}

export async function createEvent(
  slug: string, 
  title: string,
  category: string = 'sajam',
  languageCode: string = 'sr-Latn'
): Promise<{ data: any; error: Error | null }> {
  try {
    const validCategory = ["sajam", "kongres", "izlozba", "koncert", "ostalo"].includes(category.toLowerCase())
      ? category.toLowerCase()
      : 'sajam';

    const { data: event, error: eventError } = await supabase
      .from('events')
      .insert([
        { 
          slug, 
          category: validCategory,
          status: 'planiran',
          date_confirmed: false,
          start_date: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (eventError) throw eventError;

    const { data: translation, error: transError } = await supabase
      .from('event_translations')
      .insert([
        {
          event_id: event.id,
          language_code: languageCode,
          title: title,
          status: 'DRAFT',
          excerpt: '',
          description_blocks: [],
          seo_metadata: { category }
        }
      ])
      .select()
      .single();

    if (transError) throw transError;

    return { data: event, error: null };
  } catch (err: any) {
    console.error("Error creating event:", err);
    return { data: null, error: err };
  }
}

export async function duplicateEvent(
  eventId: string,
  languageCode: string = "sr-Latn"
): Promise<{ data: any; error: Error | null }> {
  try {
    const { data: source, error: srcErr } = await supabase
      .from("events")
      .select("*, event_translations(*)")
      .eq("id", eventId)
      .single();

    if (srcErr || !source) {
      return { data: null, error: new Error(srcErr?.message || "Događaj nije pronađen.") };
    }

    const shiftYear = (dateStr: string | null) => {
      if (!dateStr) return null;
      const d = new Date(dateStr);
      if (Number.isNaN(d.getTime())) return dateStr;
      d.setFullYear(d.getFullYear() + 1);
      return d.toISOString().split("T")[0];
    };

    const nextStart = shiftYear(source.start_date) || new Date().toISOString().split("T")[0];
    const nextEnd = shiftYear(source.end_date);
    const nextYear = new Date(nextStart).getFullYear();
    const baseSlug = String(source.slug).replace(/-20\d{2}$/, "");
    const uniqueSlug = `${baseSlug}-${nextYear}-${Math.random().toString(36).slice(2, 5)}`;

    const { data: clonedEvent, error: cloneErr } = await supabase
      .from("events")
      .insert({
        slug: uniqueSlug,
        category: source.category,
        status: "planiran",
        date_confirmed: false,
        start_date: nextStart,
        end_date: nextEnd,
        location: source.location,
        hall: source.hall,
        organizer: source.organizer,
        featured: false,
        image_id: source.image_id,
      })
      .select()
      .single();

    if (cloneErr || !clonedEvent) {
      return { data: null, error: new Error(cloneErr?.message || "Greška pri kopiranju događaja.") };
    }

    const srTrans =
      (source.event_translations || []).find((t: any) => t.language_code === languageCode) ||
      source.event_translations?.[0];

    if (srTrans) {
      await supabase.from("event_translations").insert({
        event_id: clonedEvent.id,
        language_code: srTrans.language_code || languageCode,
        title: `${srTrans.title} (Kopija ${nextYear})`,
        excerpt: srTrans.excerpt || "",
        description_blocks: srTrans.description_blocks || [],
        program: srTrans.program || [],
        documents: srTrans.documents || [],
        seo_metadata: srTrans.seo_metadata || {},
        status: "DRAFT",
      });
    }

    return { data: clonedEvent, error: null };
  } catch (err: any) {
    console.error("Error duplicating event:", err);
    return { data: null, error: err };
  }
}
