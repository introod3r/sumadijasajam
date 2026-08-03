/**
 * Minimal i18n layer. Serbian Latin is the only shipped locale in Phase 1;
 * adding English later means adding a dictionary, not refactoring components.
 */

export const locales = ["sr"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "sr";

const sr = {
  "nav.events": "Događaji",
  "nav.exhibitors": "Izlagači",
  "nav.visitors": "Posetioci",
  "nav.venue": "Prostor",
  "nav.news": "Vesti",
  "nav.about": "O nama",
  "nav.contact": "Kontakt",
  "nav.search": "Pretraga",
  "cta.becomeExhibitor": "Postanite izlagač",
  "cta.allEvents": "Svi događaji",
  "cta.moreInfo": "Više informacija",
  "cta.program": "Program",
  "cta.apply": "Prijavite se",
  "common.menu": "Meni",
  "common.close": "Zatvori",
  "common.category": "Kategorija",
  "common.hall": "Hala",
  "common.dateTbc": "Termin se potvrđuje",
} as const;

export type TranslationKey = keyof typeof sr;

const dictionaries: Record<Locale, Record<TranslationKey, string>> = { sr };

export function t(key: TranslationKey, locale: Locale = defaultLocale): string {
  return dictionaries[locale][key] ?? key;
}
