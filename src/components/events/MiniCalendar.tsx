import { Calendar } from "@/components/ui/calendar";
import { type FairEvent } from "@/data/types";
import { srLatn } from "date-fns/locale";

interface MiniCalendarProps {
  events: FairEvent[];
  selectedDate?: Date;
  onSelectDate?: (date: Date | undefined) => void;
  className?: string;
}

export function MiniCalendar({ events, selectedDate, onSelectDate, className }: MiniCalendarProps) {
  // Extract all event dates
  const eventDates = events.flatMap(event => {
    const dates = [];
    let current = new Date(event.startDate);
    const end = new Date(event.endDate);
    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  });

  return (
    <div className="bg-card border rounded-2xl p-4 shadow-sm">
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={onSelectDate}
        className={className}
        locale={srLatn}
        modifiers={{
          hasEvent: eventDates,
        }}
        modifiersStyles={{
          hasEvent: { 
            fontWeight: "bold",
            color: "var(--color-primary)",
            textDecoration: "underline",
            textDecorationColor: "var(--color-accent)",
            textDecorationThickness: "2px",
            textUnderlineOffset: "4px"
          }
        }}
      />
    </div>
  );
}
