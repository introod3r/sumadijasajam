import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { 
  Building2, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Search, 
  Maximize2,
  Info,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export type StandStatus = "available" | "reserved" | "occupied";

export interface BoothStand {
  id: string;
  code: string;
  hall: "hala-a" | "hala-b" | "otvoreni-prostor";
  sizeSqm: number;
  status: StandStatus;
  companyName?: string;
  category?: string;
  dimensions: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const MOCK_STANDS: BoothStand[] = [
  // Hala A (Main Hall)
  { id: "a-01", code: "A-01", hall: "hala-a", sizeSqm: 48, status: "occupied", companyName: "AgroInvest Srbija DOO", category: "Mehanizacija", dimensions: "8m x 6m", x: 40, y: 40, width: 140, height: 90 },
  { id: "a-02", code: "A-02", hall: "hala-a", sizeSqm: 32, status: "occupied", companyName: "Seme & Hibridi Kragujevac", category: "Ratarstvo", dimensions: "8m x 4m", x: 200, y: 40, width: 120, height: 90 },
  { id: "a-03", code: "A-03", hall: "hala-a", sizeSqm: 24, status: "available", dimensions: "6m x 4m", x: 340, y: 40, width: 100, height: 90 },
  { id: "a-04", code: "A-04", hall: "hala-a", sizeSqm: 24, status: "available", dimensions: "6m x 4m", x: 460, y: 40, width: 100, height: 90 },
  { id: "a-05", code: "A-05", hall: "hala-a", sizeSqm: 36, status: "reserved", companyName: "BioFert Eko Đubriva", category: "Zaštita bilja", dimensions: "6m x 6m", x: 580, y: 40, width: 120, height: 90 },

  { id: "a-06", code: "A-06", hall: "hala-a", sizeSqm: 64, status: "occupied", companyName: "AgroTraktori Centar", category: "Poljoprivredne mašine", dimensions: "8m x 8m", x: 40, y: 160, width: 160, height: 120 },
  { id: "a-07", code: "A-07", hall: "hala-a", sizeSqm: 24, status: "available", dimensions: "6m x 4m", x: 220, y: 160, width: 100, height: 120 },
  { id: "a-08", code: "A-08", hall: "hala-a", sizeSqm: 24, status: "available", dimensions: "6m x 4m", x: 340, y: 160, width: 100, height: 120 },
  { id: "a-09", code: "A-09", hall: "hala-a", sizeSqm: 40, status: "reserved", companyName: "Solar Energy Systems", category: "Obnovljivi izvori", dimensions: "8m x 5m", x: 460, y: 160, width: 130, height: 120 },
  { id: "a-10", code: "A-10", hall: "hala-a", sizeSqm: 30, status: "available", dimensions: "6m x 5m", x: 610, y: 160, width: 90, height: 120 },

  // Hala B (Small Hall)
  { id: "b-01", code: "B-01", hall: "hala-b", sizeSqm: 20, status: "occupied", companyName: "Pekarska Oprema AS", category: "Prehrana", dimensions: "5m x 4m", x: 50, y: 50, width: 130, height: 100 },
  { id: "b-02", code: "B-02", hall: "hala-b", sizeSqm: 20, status: "available", dimensions: "5m x 4m", x: 200, y: 50, width: 130, height: 100 },
  { id: "b-03", code: "B-03", hall: "hala-b", sizeSqm: 20, status: "available", dimensions: "5m x 4m", x: 350, y: 50, width: 130, height: 100 },
  { id: "b-04", code: "B-04", hall: "hala-b", sizeSqm: 30, status: "occupied", companyName: "Destilerija Šumadinka", category: "Pića i destilati", dimensions: "6m x 5m", x: 500, y: 50, width: 160, height: 100 },

  { id: "b-05", code: "B-05", hall: "hala-b", sizeSqm: 24, status: "available", dimensions: "6m x 4m", x: 50, y: 180, width: 140, height: 110 },
  { id: "b-06", code: "B-06", hall: "hala-b", sizeSqm: 24, status: "reserved", companyName: "Mlekara Kragujevac", category: "Mlečni proizvodi", dimensions: "6m x 4m", x: 210, y: 180, width: 140, height: 110 },
  { id: "b-07", code: "B-07", hall: "hala-b", sizeSqm: 40, status: "available", dimensions: "8m x 5m", x: 370, y: 180, width: 180, height: 110 },

  // Otvoreni prostor
  { id: "o-01", code: "OP-01", hall: "otvoreni-prostor", sizeSqm: 100, status: "occupied", companyName: "Kombajni i Teška Mehanizacija", category: "Teška mehanizacija", dimensions: "10m x 10m", x: 40, y: 40, width: 200, height: 120 },
  { id: "o-02", code: "OP-02", hall: "otvoreni-prostor", sizeSqm: 80, status: "available", dimensions: "10m x 8m", x: 260, y: 40, width: 180, height: 120 },
  { id: "o-03", code: "OP-03", hall: "otvoreni-prostor", sizeSqm: 120, status: "available", dimensions: "12m x 10m", x: 460, y: 40, width: 220, height: 120 },
  { id: "o-04", code: "OP-04", hall: "otvoreni-prostor", sizeSqm: 60, status: "reserved", companyName: "Montažne Hale & Šatori", category: "Konstrukcije", dimensions: "10m x 6m", x: 40, y: 180, width: 160, height: 110 },
  { id: "o-05", code: "OP-05", hall: "otvoreni-prostor", sizeSqm: 80, status: "available", dimensions: "10m x 8m", x: 220, y: 180, width: 180, height: 110 },
];

export function InteractiveFloorPlan() {
  const [activeHall, setActiveHall] = useState<"hala-a" | "hala-b" | "otvoreni-prostor">("hala-a");
  const [selectedStand, setSelectedStand] = useState<BoothStand | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const currentStands = MOCK_STANDS.filter((s) => s.hall === activeHall);

  const filteredStands = currentStands.filter((stand) => {
    if (filterStatus !== "ALL" && stand.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchCode = stand.code.toLowerCase().includes(q);
      const matchCompany = stand.companyName?.toLowerCase().includes(q);
      const matchCat = stand.category?.toLowerCase().includes(q);
      return matchCode || matchCompany || matchCat;
    }
    return true;
  });

  const availableCount = currentStands.filter((s) => s.status === "available").length;
  const occupiedCount = currentStands.filter((s) => s.status === "occupied").length;
  const reservedCount = currentStands.filter((s) => s.status === "reserved").length;

  return (
    <div className="space-y-6">
      {/* Header & Hall Selector */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-muted/60 rounded-xl border">
          <button
            type="button"
            onClick={() => { setActiveHall("hala-a"); setSelectedStand(null); }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeHall === "hala-a" ? "bg-accent text-accent-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Hala A (1.600 m²)
          </button>
          <button
            type="button"
            onClick={() => { setActiveHall("hala-b"); setSelectedStand(null); }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeHall === "hala-b" ? "bg-accent text-accent-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Hala B (800 m²)
          </button>
          <button
            type="button"
            onClick={() => { setActiveHall("otvoreni-prostor"); setSelectedStand(null); }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
              activeHall === "otvoreni-prostor" ? "bg-accent text-accent-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Otvoreni plato (3.500 m²)
          </button>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Slobodno ({availableCount})
          </span>
          <span className="flex items-center gap-1.5 text-amber-600">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Rezervisano ({reservedCount})
          </span>
          <span className="flex items-center gap-1.5 text-rose-600">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            Zauzeto ({occupiedCount})
          </span>
        </div>
      </div>

      {/* Interactive Map Canvas Container */}
      <div className="relative rounded-2xl border bg-card p-4 sm:p-6 shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretraži štand ili izlagača..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={filterStatus === "ALL" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFilterStatus("ALL")}
              className="text-xs h-8"
            >
              Svi štandovi
            </Button>
            <Button
              variant={filterStatus === "available" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFilterStatus("available")}
              className="text-xs h-8 text-emerald-600 font-bold"
            >
              Samo slobodni
            </Button>
          </div>
        </div>

        {/* SVG Floor Map */}
        <div className="relative w-full overflow-x-auto bg-muted/20 rounded-xl border p-4">
          <svg
            viewBox="0 0 740 320"
            className="w-full min-w-[640px] h-auto select-none"
          >
            {/* Background Grid Pattern */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
              </pattern>
            </defs>
            <rect width="740" height="320" fill="url(#grid)" />

            {/* Entrance indicator */}
            <rect x="330" y="305" width="80" height="15" rx="3" fill="#0C2A1E" />
            <text x="370" y="316" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
              GLAVNI ULAZ
            </text>

            {/* Render Stands */}
            {filteredStands.map((stand) => {
              const isSelected = selectedStand?.id === stand.id;
              
              let fill = "#10B981"; // emerald available
              let stroke = "#059669";
              let textFill = "#ffffff";

              if (stand.status === "reserved") {
                fill = "#F59E0B"; // amber
                stroke = "#D97706";
              } else if (stand.status === "occupied") {
                fill = "#EF4444"; // rose
                stroke = "#DC2626";
              }

              return (
                <g
                  key={stand.id}
                  onClick={() => setSelectedStand(stand)}
                  className="cursor-pointer transition-all hover:opacity-90"
                >
                  {/* Stand Rectangle */}
                  <rect
                    x={stand.x}
                    y={stand.y}
                    width={stand.width}
                    height={stand.height}
                    rx={6}
                    fill={fill}
                    fillOpacity={isSelected ? 0.95 : 0.8}
                    stroke={isSelected ? "#000000" : stroke}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="transition-all"
                  />

                  {/* Stand Code */}
                  <text
                    x={stand.x + stand.width / 2}
                    y={stand.y + 24}
                    fill={textFill}
                    fontSize="13"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {stand.code}
                  </text>

                  {/* Size Label */}
                  <text
                    x={stand.x + stand.width / 2}
                    y={stand.y + 42}
                    fill={textFill}
                    fontSize="10"
                    opacity={0.9}
                    textAnchor="middle"
                  >
                    {stand.sizeSqm} m²
                  </text>

                  {/* Company / Status Text */}
                  {stand.companyName && stand.width >= 100 && (
                    <text
                      x={stand.x + stand.width / 2}
                      y={stand.y + stand.height - 14}
                      fill={textFill}
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      className="truncate"
                    >
                      {stand.companyName.length > 18 ? stand.companyName.slice(0, 16) + "…" : stand.companyName}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Stand Info Card */}
        {selectedStand && (
          <div className="mt-4 p-4 rounded-xl bg-surface border border-accent/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all animate-fade-in">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg font-display text-foreground">
                  Štand {selectedStand.code}
                </span>
                <Badge
                  className={
                    selectedStand.status === "available"
                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30"
                      : selectedStand.status === "reserved"
                      ? "bg-amber-500/15 text-amber-600 border-amber-500/30"
                      : "bg-rose-500/15 text-rose-600 border-rose-500/30"
                  }
                >
                  {selectedStand.status === "available" ? "Slobodan štand" : selectedStand.status === "reserved" ? "Rezervisan" : "Zauzet"}
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground">
                Dimenzije: <strong>{selectedStand.dimensions}</strong> ({selectedStand.sizeSqm} m²) | Lokacija: <strong>{activeHall.toUpperCase().replace("-", " ")}</strong>
              </p>

              {selectedStand.companyName && (
                <p className="text-xs font-semibold text-accent">
                  Izlagač: {selectedStand.companyName} {selectedStand.category ? `(${selectedStand.category})` : ""}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {selectedStand.status === "available" ? (
                <Button asChild size="sm" className="font-bold gap-1.5 w-full sm:w-auto">
                  <Link to="/izlagaci/prijava">
                    Rezerviši ovaj štand <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                  <Link to="/izlagaci/prijava">Pogledaj ostale slobodne pozicije</Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
