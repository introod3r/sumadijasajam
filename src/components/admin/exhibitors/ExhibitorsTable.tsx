import { useState, useEffect } from "react";
import { 
  Search, 
  Download, 
  Eye, 
  Trash2, 
  Building2, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  FileText, 
  Zap, 
  Droplets, 
  Wifi, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle,
  CreditCard,
  RefreshCw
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ExhibitorApplication,
  ApplicationStatus,
  getExhibitorApplications,
  updateExhibitorApplicationStatus,
  deleteExhibitorApplication,
  exportApplicationsToCsv,
} from "@/lib/api/exhibitorApplications";
import { toast } from "sonner";

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any; color: string }> = {
  NEW: { label: "Nova prijava", variant: "default", icon: AlertCircle, color: "bg-amber-500/15 text-amber-600 border-amber-500/30" },
  IN_REVIEW: { label: "U obradi", variant: "secondary", icon: Clock, color: "bg-blue-500/15 text-blue-600 border-blue-500/30" },
  APPROVED: { label: "Odobrena", variant: "default", icon: CheckCircle2, color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" },
  PAID: { label: "Plaćeno", variant: "default", icon: CreditCard, color: "bg-purple-500/15 text-purple-600 border-purple-500/30" },
  REJECTED: { label: "Odbijena", variant: "destructive", icon: XCircle, color: "bg-rose-500/15 text-rose-600 border-rose-500/30" },
  ARCHIVED: { label: "Arhivirana", variant: "outline", icon: FileText, color: "bg-muted text-muted-foreground border-border" },
};

export function ExhibitorsTable() {
  const [applications, setApplications] = useState<ExhibitorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedApp, setSelectedApp] = useState<ExhibitorApplication | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    const data = await getExhibitorApplications({
      status: statusFilter,
      search: search.trim() || undefined,
    });
    setApplications(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApplications();
  };

  const handleOpenDetails = (app: ExhibitorApplication) => {
    setSelectedApp(app);
    setAdminNotes(app.admin_notes || "");
  };

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    if (!selectedApp) return;
    setIsUpdating(true);
    const { success, error } = await updateExhibitorApplicationStatus(
      selectedApp.id,
      newStatus,
      adminNotes
    );
    if (success) {
      toast.success(`Status promenjen u: ${STATUS_CONFIG[newStatus].label}`);
      setSelectedApp({ ...selectedApp, status: newStatus, admin_notes: adminNotes });
      fetchApplications();
    } else {
      toast.error(error?.message || "Greška pri promeni statusa.");
    }
    setIsUpdating(false);
  };

  const handleSaveNotes = async () => {
    if (!selectedApp) return;
    setIsUpdating(true);
    const { success, error } = await updateExhibitorApplicationStatus(
      selectedApp.id,
      selectedApp.status,
      adminNotes
    );
    if (success) {
      toast.success("Napomene su sačuvane.");
      setSelectedApp({ ...selectedApp, admin_notes: adminNotes });
      fetchApplications();
    } else {
      toast.error(error?.message || "Greška pri čuvanju napomena.");
    }
    setIsUpdating(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Da li ste sigurni da želite da obrišete ovu prijavu?")) return;
    const { success, error } = await deleteExhibitorApplication(id);
    if (success) {
      toast.success("Prijava je obrisana.");
      if (selectedApp?.id === id) setSelectedApp(null);
      fetchApplications();
    } else {
      toast.error(error?.message || "Greška pri brisanju.");
    }
  };

  // Metrics
  const totalApps = applications.length;
  const newAppsCount = applications.filter((a) => a.status === "NEW").length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED" || a.status === "PAID").length;
  const totalEstimated = applications.reduce((sum, a) => sum + (Number(a.estimated_total) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ukupno prijava</span>
          <div className="text-2xl font-bold font-display mt-1">{totalApps}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Nove prijave</span>
          <div className="text-2xl font-bold font-display text-amber-600 mt-1">{newAppsCount}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Odobrene / Plaćene</span>
          <div className="text-2xl font-bold font-display text-emerald-600 mt-1">{approvedCount}</div>
        </div>
        <div className="p-4 rounded-xl border bg-card shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Procenjena vrednost</span>
          <div className="text-2xl font-bold font-display text-accent mt-1">
            {new Intl.NumberFormat("sr-RS").format(totalEstimated)} RSD
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Status Filter & Export */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretraži firmu, PIB, kontakt, email..."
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] h-10">
              <SelectValue placeholder="Status prijave" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Svi statusi</SelectItem>
              <SelectItem value="NEW">Nove prijave</SelectItem>
              <SelectItem value="IN_REVIEW">U obradi</SelectItem>
              <SelectItem value="APPROVED">Odobrene</SelectItem>
              <SelectItem value="PAID">Plaćene</SelectItem>
              <SelectItem value="REJECTED">Odbijene</SelectItem>
              <SelectItem value="ARCHIVED">Arhivirane</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            onClick={fetchApplications}
            className="h-10 px-3"
            title="Osveži"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => exportApplicationsToCsv(applications)}
            disabled={applications.length === 0}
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
              <TableHead className="font-bold">Kompanija / PIB</TableHead>
              <TableHead className="font-bold">Sajam</TableHead>
              <TableHead className="font-bold">Kvadratura</TableHead>
              <TableHead className="font-bold">Kontakt</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="text-right font-bold">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 opacity-50" />
                  Učitavanje prijava...
                </TableCell>
              </TableRow>
            ) : applications.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  Nema pronađenih prijava izlagača.
                </TableCell>
              </TableRow>
            ) : (
              applications.map((app) => {
                const conf = STATUS_CONFIG[app.status] || STATUS_CONFIG.NEW;
                const StatusIcon = conf.icon;
                return (
                  <TableRow key={app.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(app.created_at).toLocaleDateString("sr-RS", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-foreground">{app.company_name}</div>
                      <div className="text-xs text-muted-foreground font-mono">PIB: {app.pib || "—"}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{app.event_title}</div>
                      <div className="text-xs text-muted-foreground">{app.city || app.address || "Srbija"}</div>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      {app.indoor_area_sqm > 0 && <span className="block font-semibold">{app.indoor_area_sqm} m² unutra</span>}
                      {app.outdoor_area_sqm > 0 && <span className="text-muted-foreground">{app.outdoor_area_sqm} m² spolja</span>}
                      {!app.indoor_area_sqm && !app.outdoor_area_sqm && <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="font-medium text-foreground">{app.contact_person}</div>
                      <div className="text-muted-foreground">{app.email}</div>
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${conf.color}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {conf.label}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetails(app)}
                          className="h-8 px-2 text-foreground hover:bg-muted"
                        >
                          <Eye className="h-4 w-4 mr-1 text-accent" />
                          <span>Pregled</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(app.id)}
                          className="h-8 w-8 p-0 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Application Details Dialog Modal */}
      {selectedApp && (
        <Dialog open={!!selectedApp} onOpenChange={(open) => !open && setSelectedApp(null)}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                <div>
                  <DialogTitle className="text-xl font-bold font-display">
                    {selectedApp.company_name}
                  </DialogTitle>
                  <DialogDescription className="text-xs mt-1">
                    Prijava za: <strong className="text-foreground">{selectedApp.event_title}</strong> (Primljeno: {new Date(selectedApp.created_at).toLocaleString("sr-RS")})
                  </DialogDescription>
                </div>
                <Badge className={STATUS_CONFIG[selectedApp.status]?.color}>
                  {STATUS_CONFIG[selectedApp.status]?.label}
                </Badge>
              </div>
            </DialogHeader>

            <div className="space-y-6 pt-4 text-sm">
              {/* Status Updater */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-muted/50 border">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Promeni status prijave:
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Ažurirajte trenutni status obrade za službu sajma
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={selectedApp.status}
                    onValueChange={(val) => handleStatusChange(val as ApplicationStatus)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger className="w-[180px] h-9 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">Nova prijava</SelectItem>
                      <SelectItem value="IN_REVIEW">U obradi</SelectItem>
                      <SelectItem value="APPROVED">Odobrena</SelectItem>
                      <SelectItem value="PAID">Plaćeno</SelectItem>
                      <SelectItem value="REJECTED">Odbijena</SelectItem>
                      <SelectItem value="ARCHIVED">Arhivirana</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Grid with Company & Contact details */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 rounded-xl border bg-card">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-accent flex items-center gap-2">
                    <Building2 className="h-4 w-4" /> Podaci o preduzeću
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <div><span className="text-muted-foreground">Naziv:</span> <strong className="text-foreground">{selectedApp.company_name}</strong></div>
                    <div><span className="text-muted-foreground">PIB:</span> <span className="font-mono">{selectedApp.pib || "—"}</span></div>
                    <div><span className="text-muted-foreground">Matični broj:</span> <span className="font-mono">{selectedApp.maticni_broj || "—"}</span></div>
                    <div><span className="text-muted-foreground">Adresa:</span> {selectedApp.address || "—"}, {selectedApp.postal_code || ""} {selectedApp.city || ""}</div>
                    <div><span className="text-muted-foreground">Država:</span> {selectedApp.country || "Srbija"}</div>
                    {selectedApp.website && (
                      <div>
                        <span className="text-muted-foreground">Veb sajt:</span>{" "}
                        <a href={selectedApp.website.startsWith("http") ? selectedApp.website : `https://${selectedApp.website}`} target="_blank" rel="noreferrer" className="text-accent underline">
                          {selectedApp.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-xl border bg-card">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-accent flex items-center gap-2">
                    <Phone className="h-4 w-4" /> Kontakt osoba
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    <div><span className="text-muted-foreground">Ime i prezime:</span> <strong className="text-foreground">{selectedApp.contact_person}</strong></div>
                    <div><span className="text-muted-foreground">E-mail:</span> <a href={`mailto:${selectedApp.email}`} className="text-foreground hover:text-accent font-medium">{selectedApp.email}</a></div>
                    <div><span className="text-muted-foreground">Telefon:</span> <a href={`tel:${selectedApp.phone}`} className="text-foreground hover:text-accent font-medium">{selectedApp.phone}</a></div>
                  </div>
                </div>
              </div>

              {/* Space & Requirements */}
              <div className="p-4 rounded-xl border bg-card space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-accent flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Naručeni prostor i priključci
                </h4>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-muted/50 border">
                    <span className="text-muted-foreground block">Zatvoreni prostor:</span>
                    <span className="text-base font-bold text-foreground">{selectedApp.indoor_area_sqm || 0} m²</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/50 border">
                    <span className="text-muted-foreground block">Otvoreni prostor:</span>
                    <span className="text-base font-bold text-foreground">{selectedApp.outdoor_area_sqm || 0} m²</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/50 border">
                    <span className="text-muted-foreground block">Tip štanda:</span>
                    <span className="text-sm font-bold text-foreground">{selectedApp.stand_construction_type || "Samo prostor"}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 border-t text-xs">
                  <div className={`flex items-center gap-1.5 ${selectedApp.electricity_needed ? "text-emerald-600 font-bold" : "text-muted-foreground opacity-50"}`}>
                    <Zap className="h-4 w-4" /> Struja {selectedApp.electricity_power ? `(${selectedApp.electricity_power})` : ""}
                  </div>
                  <div className={`flex items-center gap-1.5 ${selectedApp.water_needed ? "text-emerald-600 font-bold" : "text-muted-foreground opacity-50"}`}>
                    <Droplets className="h-4 w-4" /> Priključak vode
                  </div>
                  <div className={`flex items-center gap-1.5 ${selectedApp.internet_needed ? "text-emerald-600 font-bold" : "text-muted-foreground opacity-50"}`}>
                    <Wifi className="h-4 w-4" /> Internet priključak
                  </div>
                </div>

                {selectedApp.activity_description && (
                  <div className="pt-2 border-t text-xs">
                    <span className="text-muted-foreground font-semibold block mb-1">Opis delatnosti / Eksponati:</span>
                    <p className="bg-muted/40 p-2.5 rounded-lg text-foreground/90 whitespace-pre-wrap">
                      {selectedApp.activity_description}
                    </p>
                  </div>
                )}
              </div>

              {/* Admin Notes */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                  Interne beleške sajma (Vidljivo samo administratorima):
                </label>
                <textarea
                  rows={3}
                  className="w-full p-3 rounded-xl border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Unesite internu napomenu o dodeljenom štandu, ugovoru ili avansu..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={handleSaveNotes} disabled={isUpdating} className="h-8">
                    Sačuvaj napomenu
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
