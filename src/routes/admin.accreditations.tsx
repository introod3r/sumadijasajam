import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { 
  Search, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trash2, 
  IdCard, 
  Building2, 
  Mail, 
  Phone, 
  QrCode, 
  RefreshCw,
  Printer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  VisitorAccreditation,
  AccreditationType,
  AccreditationStatus,
  getAccreditations,
  updateAccreditationStatus,
} from "@/lib/api/accreditations";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/accreditations")({
  component: AdminAccreditationsPage,
});

const TYPE_CONFIG: Record<AccreditationType, { label: string; color: string }> = {
  MEDIA: { label: "Novinari i Mediji", color: "bg-blue-500/15 text-blue-600 border-blue-500/30" },
  B2B: { label: "B2B Posetioci", color: "bg-purple-500/15 text-purple-600 border-purple-500/30" },
  VIP: { label: "VIP Zvanice", color: "bg-amber-500/15 text-amber-600 border-amber-500/30" },
  DELEGATION: { label: "Poslovna Delegacija", color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" },
};

const STATUS_CONFIG: Record<AccreditationStatus, { label: string; icon: any; color: string }> = {
  PENDING: { label: "Na čekanju", icon: Clock, color: "bg-amber-500/15 text-amber-600 border-amber-500/30" },
  APPROVED: { label: "Odobrena", icon: CheckCircle2, color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" },
  REJECTED: { label: "Odbijena", icon: XCircle, color: "bg-rose-500/15 text-rose-600 border-rose-500/30" },
};

function AdminAccreditationsPage() {
  const [accreditations, setAccreditations] = useState<VisitorAccreditation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedAcc, setSelectedAcc] = useState<VisitorAccreditation | null>(null);

  const fetchAccreditations = async () => {
    setLoading(true);
    const data = await getAccreditations({
      type: typeFilter,
      status: statusFilter,
      search: search.trim() || undefined,
    });
    setAccreditations(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAccreditations();
  }, [typeFilter, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAccreditations();
  };

  const handleStatusChange = async (id: string, status: AccreditationStatus) => {
    const { success, error } = await updateAccreditationStatus(id, status);
    if (success) {
      toast.success(`Akreditacija je označena kao: ${STATUS_CONFIG[status].label}`);
      if (selectedAcc && selectedAcc.id === id) {
        setSelectedAcc({ ...selectedAcc, status });
      }
      fetchAccreditations();
    } else {
      toast.error(error?.message || "Greška pri promeni statusa.");
    }
  };

  const handleExportCsv = () => {
    if (accreditations.length === 0) return;
    const headers = ["ID", "Datum", "Sajam", "Tip", "Ime i Prezime", "Email", "Telefon", "Medij/Firma", "Funkcija", "Novinarska Legit.", "QR Token", "Status"];
    const rows = accreditations.map((a) => [
      `"${a.id}"`,
      `"${new Date(a.created_at).toLocaleDateString("sr-RS")}"`,
      `"${(a.event_title || "").replace(/"/g, '""')}"`,
      `"${a.type}"`,
      `"${(a.full_name || "").replace(/"/g, '""')}"`,
      `"${a.email}"`,
      `"${a.phone}"`,
      `"${(a.company_or_media || "").replace(/"/g, '""')}"`,
      `"${(a.job_title || "").replace(/"/g, '""')}"`,
      `"${(a.press_card_number || "").replace(/"/g, '""')}"`,
      `"${a.qr_code_token}"`,
      `"${a.status}"`,
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `akreditacije_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-display">B2B i Medijske Akreditacije</h1>
        <p className="text-muted-foreground">Upravljanje zahtevima za propusnice novinara, fotoreportera i poslovnih posetilaca.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ukupno zahteva</span>
          <div className="text-2xl font-bold font-display mt-1">{accreditations.length}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Novinari / Mediji</span>
          <div className="text-2xl font-bold font-display text-blue-600 mt-1">
            {accreditations.filter((a) => a.type === "MEDIA").length}
          </div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-purple-600 uppercase tracking-wider">B2B / Delegacije</span>
          <div className="text-2xl font-bold font-display text-purple-600 mt-1">
            {accreditations.filter((a) => a.type === "B2B" || a.type === "DELEGATION").length}
          </div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Odobrene propusnice</span>
          <div className="text-2xl font-bold font-display text-emerald-600 mt-1">
            {accreditations.filter((a) => a.status === "APPROVED").length}
          </div>
        </div>
      </div>

      {/* Controls: Search, Filters & Export */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretraži ime, redakciju, firmu, token..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
          </div>
          <Button type="submit" variant="secondary" className="h-10">
            Traži
          </Button>
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[160px] h-10">
              <SelectValue placeholder="Tip akreditacije" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Svi tipovi</SelectItem>
              <SelectItem value="MEDIA">Mediji / Press</SelectItem>
              <SelectItem value="B2B">B2B Posetioci</SelectItem>
              <SelectItem value="VIP">VIP Zvanice</SelectItem>
              <SelectItem value="DELEGATION">Delegacije</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px] h-10">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Svi statusi</SelectItem>
              <SelectItem value="APPROVED">Odobrene</SelectItem>
              <SelectItem value="PENDING">Na čekanju</SelectItem>
              <SelectItem value="REJECTED">Odbijene</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            onClick={fetchAccreditations}
            className="h-10 px-3"
            title="Osveži"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleExportCsv}
            disabled={accreditations.length === 0}
            className="h-10 gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>Izvoz u CSV</span>
          </Button>
        </div>
      </div>

      {/* Main Table */}
      <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="font-bold">Datum</TableHead>
              <TableHead className="font-bold">Ime i Prezime</TableHead>
              <TableHead className="font-bold">Medij / Kompanija</TableHead>
              <TableHead className="font-bold">Sajam</TableHead>
              <TableHead className="font-bold">Tip</TableHead>
              <TableHead className="font-bold">QR Token</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="text-right font-bold">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 opacity-50" />
                  Učitavanje akreditacija...
                </TableCell>
              </TableRow>
            ) : accreditations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                  Nema pronađenih akreditacija.
                </TableCell>
              </TableRow>
            ) : (
              accreditations.map((acc) => {
                const typeConf = TYPE_CONFIG[acc.type] || TYPE_CONFIG.MEDIA;
                const statusConf = STATUS_CONFIG[acc.status] || STATUS_CONFIG.APPROVED;
                const StatusIcon = statusConf.icon;

                return (
                  <TableRow key={acc.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(acc.created_at).toLocaleDateString("sr-RS")}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-foreground">{acc.full_name}</div>
                      <div className="text-xs text-muted-foreground">{acc.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">{acc.company_or_media}</div>
                      <div className="text-xs text-muted-foreground">{acc.job_title || "Predstavnik"}</div>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {acc.event_title}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${typeConf.color}`}>
                        {typeConf.label}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-accent">
                      {acc.qr_code_token}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${statusConf.color}`}>
                        <StatusIcon className="h-3 w-3" />
                        {statusConf.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedAcc(acc)}
                          className="h-8 px-2"
                        >
                          <QrCode className="h-4 w-4 mr-1 text-accent" />
                          <span>Propusnica</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Digital Pass / Badge Modal */}
      {selectedAcc && (
        <Dialog open={!!selectedAcc} onOpenChange={(open) => !open && setSelectedAcc(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader className="border-b pb-4">
              <DialogTitle className="text-xl font-bold font-display">
                Zvanična Propusnica / Akreditacija
              </DialogTitle>
              <DialogDescription className="text-xs">
                Šumadija sajam — Digitalna akreditacija
              </DialogDescription>
            </DialogHeader>

            <div className="p-6 rounded-2xl bg-surface border border-accent/30 text-center space-y-4 shadow-sm">
              <div className="inline-block p-3 bg-white rounded-xl shadow-xs border">
                {/* Visual SVG QR Code placeholder */}
                <div className="w-32 h-32 mx-auto flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <QrCode className="h-16 w-16 text-[#0C2A1E]" />
                  <span className="font-mono text-xs font-bold text-[#0C2A1E] mt-1">{selectedAcc.qr_code_token}</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold font-display text-foreground">{selectedAcc.full_name}</h3>
                <p className="text-sm font-semibold text-accent">{selectedAcc.company_or_media}</p>
                {selectedAcc.job_title && <p className="text-xs text-muted-foreground mt-0.5">{selectedAcc.job_title}</p>}
              </div>

              <div className="pt-3 border-t text-xs space-y-1 text-muted-foreground">
                <div>Manifestacija: <strong className="text-foreground">{selectedAcc.event_title}</strong></div>
                <div>Kategorija: <strong className="text-foreground">{TYPE_CONFIG[selectedAcc.type]?.label}</strong></div>
                {selectedAcc.press_card_number && (
                  <div>Broj legitimacije: <strong className="font-mono text-foreground">{selectedAcc.press_card_number}</strong></div>
                )}
              </div>

              <div className="pt-2 flex justify-center gap-2">
                <Button size="sm" variant="outline" onClick={() => window.print()} className="gap-1.5">
                  <Printer className="h-4 w-4" /> Štampaj bedž
                </Button>
                {selectedAcc.status === "PENDING" && (
                  <Button 
                    size="sm" 
                    onClick={() => handleStatusChange(selectedAcc.id, "APPROVED")} 
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    Odobri
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
