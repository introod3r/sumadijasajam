import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EventFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedMonth: string;
  onMonthChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
}

export function EventFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedMonth,
  onMonthChange,
  statusFilter,
  onStatusChange,
}: EventFiltersProps) {
  // Generate next 14 months for the dropdown so upcoming year-end events are included
  const months = [];
  const d = new Date();
  d.setDate(1); // avoid end of month skipping issues
  for (let i = 0; i < 14; i++) {
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("sr-Latn", { month: "long", year: "numeric" });
    months.push({ value, label: label.charAt(0).toUpperCase() + label.slice(1) });
    d.setMonth(d.getMonth() + 1);
  }

  return (
    <div className="bg-card border rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
      {/* Left side: Search & Selects */}
      <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-4 flex-1">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            type="text" 
            placeholder="Pretraga događaja..." 
            className="pl-9 bg-background"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        
        <select 
          className="flex h-9 w-full sm:w-[180px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">Sve kategorije</option>
          {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>

        <select 
          className="flex h-9 w-full sm:w-[180px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          value={selectedMonth}
          onChange={(e) => onMonthChange(e.target.value)}
        >
          <option value="">Svi meseci</option>
          {months.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      {/* Right side: Status toggles */}
      <div className="flex items-center gap-2 w-full lg:w-auto justify-start lg:justify-end">
        <button
          onClick={() => onStatusChange(statusFilter === 'uskoro' ? '' : 'uskoro')}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-colors border",
            statusFilter === 'uskoro' 
              ? "bg-accent text-accent-foreground border-accent" 
              : "bg-background text-muted-foreground hover:bg-muted"
          )}
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent" />
            Uskoro
          </span>
        </button>
        <button
          onClick={() => onStatusChange(statusFilter === 'u-toku' ? '' : 'u-toku')}
          className={cn(
            "px-4 py-1.5 rounded-full text-sm font-medium transition-colors border",
            statusFilter === 'u-toku' 
              ? "bg-destructive text-destructive-foreground border-destructive" 
              : "bg-background text-muted-foreground hover:bg-muted"
          )}
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-destructive" />
            U toku
          </span>
        </button>
      </div>
    </div>
  );
}
