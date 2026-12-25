/**
 * Content model for Šumadija Sajam.
 * These types mirror the future CMS entities exactly — Phase 2 replaces the
 * mock modules with a data layer that returns the same shapes.
 */

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
}

export type TranslationRecord<T> = Record<string, Partial<T>>;


export type EventCategory =
  | "poljoprivreda"
  | "privreda"
  | "automobilizam"
  | "kultura"
  | "obrazovanje"
  | "tehnologija"
  | "konferencija"
  | "sport"
  | "turizam";

export type EventStatus = "najava" | "uskoro" | "u-toku" | "zavrsen";

export interface EventProgramItem {
  day: string;
  time: string;
  title: string;
  description?: string | undefined;
}

export interface EventExhibitor {
  name: string;
  hall: string;
  stand: string;
}

export interface Exhibitor {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  status: "aktivan" | "otkazan";
}

export interface EventDocument {
  title: string;
  category: "prijava" | "cenovnik" | "tehnicko" | "plan";
  fileUrl: string;
  updatedAt: string;
}

export interface FairEvent {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  description: string[];
  category: EventCategory;
  status: EventStatus;
  /** ISO date. */
  startDate: string;
  /** ISO date; equals startDate for single-day events. */
  endDate: string;
  /** True when the date is not yet confirmed by the organiser. */
  dateConfirmed: boolean;
  location: string;
  hall: string;
  organizer: string;
  registrationUrl?: string | undefined;
  image?: string | undefined;
  featured?: boolean | undefined;
  program: EventProgramItem[];
  exhibitors: EventExhibitor[];
  documents: EventDocument[];
  _translationStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | undefined;
  seo?: SeoMetadata;
  translations?: TranslationRecord<FairEvent>;
}

export type NewsCategory = "najave" | "sa-sajmova" | "mediji" | "saopstenja";

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  category: NewsCategory;
  publishedAt: string;
  image?: string;
  relatedEventSlug?: string;
  seo?: SeoMetadata;
  translations?: TranslationRecord<NewsArticle>;
}

export interface VenueSpace {
  id: string;
  slug: string;
  name: string;
  type: "hala" | "konferencija" | "otvoreni";
  /** Square metres, null when the official figure is not yet supplied. */
  areaM2: number | null;
  /** Seats or stands, null when not yet supplied. */
  capacity: number | null;
  summary: string;
  equipment: string[];
  image?: string;
}

export interface Partner {
  name: string;
  category: "institucija" | "medijski" | "poslovni";
  website?: string;
}

export interface Faq {
  audience: "posetioci" | "izlagaci";
  question: string;
  answer: string;
}
