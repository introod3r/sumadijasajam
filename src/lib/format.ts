import type { EventCategory, EventStatus, FairEvent } from "@/data/types";

const MONTHS_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAJ",
  "JUN",
  "JUL",
  "AVG",
  "SEP",
  "OKT",
  "NOV",
  "DEC",
];

const MONTHS_LONG = [
  "januar",
  "februar",
  "mart",
  "april",
  "maj",
  "jun",
  "jul",
  "avgust",
  "septembar",
  "oktobar",
  "novembar",
  "decembar",
];

function parts(iso: string) {
  if (!iso) return { y: 0, m: 1, d: 1 };
  const datePart = iso.split("T")[0];
  const [y = 0, m = 1, d = 1] = datePart.split("-").map(Number);
  return { y, m: m - 1, d };
}

export function monthShort(iso: string): string {
  return MONTHS_SHORT[parts(iso).m] ?? "";
}

export function monthLong(iso: string): string {
  return MONTHS_LONG[parts(iso).m] ?? "";
}

export function dayNumber(iso: string): string {
  return String(parts(iso).d).padStart(2, "0");
}

/** "04—07" for a range inside one month, "28.02—03.03" across months. */
export function dayRange(startIso: string, endIso: string): string {
  const s = parts(startIso);
  const e = parts(endIso);
  if (startIso === endIso) return dayNumber(startIso);
  if (s.m === e.m) return `${dayNumber(startIso)}—${dayNumber(endIso)}`;
  return `${dayNumber(startIso)}.${String(s.m + 1).padStart(2, "0")}—${dayNumber(endIso)}.${String(
    e.m + 1,
  ).padStart(2, "0")}`;
}

/** "3—6. septembar 2026." */
export function longDateRange(startIso: string, endIso: string): string {
  const s = parts(startIso);
  const e = parts(endIso);
  if (startIso === endIso) return `${s.d}. ${MONTHS_LONG[s.m]} ${s.y}.`;
  if (s.m === e.m) return `${s.d}—${e.d}. ${MONTHS_LONG[s.m]} ${s.y}.`;
  return `${s.d}. ${MONTHS_LONG[s.m]} — ${e.d}. ${MONTHS_LONG[e.m]} ${e.y}.`;
}

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  poljoprivreda: "Poljoprivreda",
  privreda: "Privreda",
  automobilizam: "Automobilizam",
  kultura: "Kultura",
  obrazovanje: "Obrazovanje",
  tehnologija: "Tehnologija",
  konferencija: "Konferencija",
  sport: "Sport",
  turizam: "Turizam",
};

export const STATUS_LABELS: Record<EventStatus, string> = {
  najava: "Najava",
  uskoro: "Uskoro",
  "u-toku": "U toku",
  zavrsen: "Završeno",
};

export function isActiveStatus(status: EventStatus): boolean {
  return status === "u-toku" || status === "uskoro";
}

export function sortByDate(events: FairEvent[]): FairEvent[] {
  return [...events].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export const NEWS_CATEGORY_LABELS: Record<import("@/data/types").NewsCategory, string> = {
  najave: "Najave",
  "sa-sajmova": "Sa sajmova",
  mediji: "Mediji",
  saopstenja: "Saopštenja",
};

/** "20. januar 2026." */
export function longDate(iso: string): string {
  const p = parts(iso);
  return `${p.d}. ${MONTHS_LONG[p.m]} ${p.y}.`;
}

export function year(iso: string): number {
  return parts(iso).y;
}
