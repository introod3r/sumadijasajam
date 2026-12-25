import { useQuery } from "@tanstack/react-query";
import { getEvents } from "@/lib/api/events";
import type { FairEvent } from "@/data/types";
import { STATUS_LABELS, sortByDate } from "@/lib/format";

export interface DynamicFeaturedNavEvent {
  id: string;
  slug: string;
  title: string;
  startShort: string;
  endShort: string | null;
  badge: string;
  isActive: boolean;
}

function formatShortDayMonth(iso: string): string {
  const datePart = (iso || "").split("T")[0] || "";
  const parts = datePart.split("-");
  if (parts.length !== 3) return "";
  return `${parts[2]}.${parts[1]}`;
}

export function useUpcomingNavEvents() {
  const { data: allEvents = [] } = useQuery<FairEvent[]>({
    queryKey: ["upcoming-events-nav"],
    queryFn: () => getEvents("sr-Latn"),
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const todayStr = new Date().toISOString().split("T")[0]!;
  const upcoming = sortByDate(
    allEvents.filter((e) => e.status !== "zavrsen" && e.endDate >= todayStr)
  );

  const activeYear =
    upcoming[0]?.startDate?.slice(0, 4) ||
    allEvents[0]?.startDate?.slice(0, 4) ||
    String(new Date().getFullYear());

  const featuredNavEvents: DynamicFeaturedNavEvent[] = upcoming.slice(0, 3).map((evt) => ({
    id: evt.id,
    slug: evt.slug,
    title: evt.title,
    startShort: formatShortDayMonth(evt.startDate),
    endShort: evt.endDate !== evt.startDate ? formatShortDayMonth(evt.endDate) : null,
    badge: STATUS_LABELS[evt.status] || "Najava",
    isActive: evt.status === "u-toku" || evt.status === "uskoro",
  }));

  return {
    upcoming,
    featuredNavEvents,
    activeYear,
    nextEvent: upcoming[0] || null,
  };
}
