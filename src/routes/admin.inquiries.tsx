import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Mail,
  Building2,
  Newspaper,
  Search,
  Download,
  Trash2,
  Eye,
  RefreshCw,
  Clock,
  CheckCircle2,
  Archive,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ContactInquiry,
  SpaceRentalInquiry,
  NewsletterSubscriber,
  InquiryStatus,
  getContactInquiries,
  updateContactInquiry,
  deleteContactInquiry,
  getSpaceRentalInquiries,
  updateSpaceRentalInquiry,
  deleteSpaceRentalInquiry,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
  downloadCsv,
} from "@/lib/api/inquiries";

export const Route = createFileRoute("/admin/inquiries")({
  head: () => ({
    meta: [{ title: "Upiti i newsletter — CMS Šumadija sajam" }],
  }),
  component: AdminInquiriesPage,
});

const STATUS_META: Record<
  InquiryStatus,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  NEW: {
    label: "NOVO",
    className: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    icon: Sparkles,
  },
  IN_REVIEW: {
    label: "U OBRADI",
    className: "bg-amber-500/15 text-amber-600 border-amber-500/30",
    icon: Clock,
  },
  ANSWERED: {
    label: "ODGOVORENO",
    className: "bg-sky-500/15 text-sky-600 border-sky-500/30",
    icon: CheckCircle2,
  },
  ARCHIVED: {
    label: "ARHIVIRANO",
    className: "bg-slate-500/15 text-slate-600 border-slate-500/30",
    icon: Archive,
  },
};

function AdminInquiriesPage() {
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [rentals, setRentals] = useState<SpaceRentalInquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [activeContact, setActiveContact] = useState<ContactInquiry | null>(null);
  const [activeRental, setActiveRental] = useState<SpaceRentalInquiry | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState<InquiryStatus>("NEW");
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const [c, r, n] = await Promise.all([
      getContactInquiries(),
      getSpaceRentalInquiries(),
      getNewsletterSubscribers(),
    ]);
    setContacts(c);
    setRentals(r);
    setSubscribers(n);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const q = search.trim().toLowerCase();
  const filteredContacts = useMemo(
    () =>
      contacts.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.topic.toLowerCase().includes(q) ||
          c.message.toLowerCase().includes(q)
      ),
    [contacts, q]
  );

  const filteredRentals = useMemo(
    () =>
      rentals.filter(
        (r) =>
          !q ||
          r.organization.toLowerCase().includes(q) ||
          r.contact_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.event_type.toLowerCase().includes(q) ||
          r.space_slug.toLowerCase().includes(q)
      ),
    [rentals, q]
  );

  const filteredSubscribers = useMemo(
    () => subscribers.filter((s) => !q || s.email.toLowerCase().includes(q)),
    [subscribers, q]
  );

  const newContactsCount = contacts.filter((c) => c.status === "NEW").length;
  const newRentalsCount = rentals.filter((r) => r.status === "NEW").length;

  const openContact = (c: ContactInquiry) => {
    setActiveContact(c);
    setNotesDraft(c.admin_notes || "");
    setStatusDraft(c.status);
  };

  const openRental = (r: SpaceRentalInquiry) => {
    setActiveRental(r);
    setNotesDraft(r.admin_notes || "");
    setStatusDraft(r.status);
  };

  const saveContact = async () => {
    if (!activeContact) return;
    setSaving(true);
    const { error } = await updateContactInquiry(activeContact.id, {
      status: statusDraft,
      admin_notes: notesDraft,
    });
    setSaving(false);
    if (error) {
      toast.error("Greška pri čuvanju: " + error.message);
      return;
    }
    toast.success("Kontakt poruka je ažurirana.");
    setActiveContact(null);
    loadAll();
  };

  const saveRental = async () => {
    if (!activeRental) return;
    setSaving(true);
    const { error } = await updateSpaceRentalInquiry(activeRental.id, {
      status: statusDraft,
      admin_notes: notesDraft,
    });
    setSaving(false);
    if (error) {
      toast.error("Greška pri čuvanju: " + error.message);
      return;
    }
    toast.success("Upit za zakup prostora je ažuriran.");
    setActiveRental(null);
    loadAll();
  };

  const removeContact = async (id: string) => {
    if (!confirm("Obrisati ovu kontakt poruku?")) return;
    const { error } = await deleteContactInquiry(id);
    if (error) return toast.error(error.message);
    toast.success("Poruka je obrisana.");
    loadAll();
  };

  const removeRental = async (id: string) => {
    if (!confirm("Obrisati ovaj upit za zakup prostora?")) return;
    const { error } = await deleteSpaceRentalInquiry(id);
    if (error) return toast.error(error.message);
    toast.success("Upit je obrisan.");
    loadAll();
  };

  const removeSubscriber = async (id: string) => {
    if (!confirm("Ukloniti ovog pretplatnika iz newsletter liste?")) return;
    const { error } = await deleteNewsletterSubscriber(id);
    if (error) return toast.error(error.message);
    toast.success("Pretplatnik je uklonjen.");
    loadAll();
  };

  const exportContactsCsv = () => {
    downloadCsv(
      `kontakt-poruke-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Datum", "Ime", "Email", "Tema", "Status", "Poruka", "Napomena"],
      filteredContacts.map((c) => [
        c.id,
        new Date(c.created_at).toLocaleString("sr-RS"),
        c.name,
        c.email,
        c.topic,
        c.status,
        c.message,
        c.admin_notes,
      ])
    );
  };

  const exportRentalsCsv = () => {
    downloadCsv(
      `zakup-prostora-upiti-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Datum", "Organizacija", "Kontakt", "Email", "Telefon", "Prostor", "Tip", "Termin", "Učesnici", "Status", "Poruka"],
      filteredRentals.map((r) => [
        r.id,
        new Date(r.created_at).toLocaleString("sr-RS"),
        r.organization,
        r.contact_name,
        r.email,
        r.phone,
        r.space_slug,
        r.event_type,
        r.date_from,
        r.attendees,
        r.status,
        r.message,
      ])
    );
  };

  const exportNewsletterCsv = () => {
    downloadCsv(
      `newsletter-pretplatnici-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Email", "Status", "Izvor", "Datum prijave"],
      filteredSubscribers.map((s) => [
        s.id,
        s.email,
        s.status,
        s.source,
        new Date(s.created_at).toLocaleString("sr-RS"),
      ])
    );
  };

  const renderStatus = (status: InquiryStatus) => {
    const meta = STATUS_META[status] || STATUS_META.NEW;
    const Icon = meta.icon;
    return (
      <Badge variant="outline" className={`gap-1 text-[10px] font-semibold ${meta.className}`}>
        <Icon className="h-3 w-3" />
        {meta.label}
      </Badge>
    );
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight">Upiti i newsletter</h1>
          <p className="text-muted-foreground mt-1">
            Centralni inbox za poruke sa kontakt forme, upite za zakup prostora i newsletter pretplatnike.
          </p>
        </div>
        <Button variant="outline" onClick={loadAll} disabled={loading} className="gap-2 self-start">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Osveži
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Kontakt poruke</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold">{contacts.length}</span>
            {newContactsCount > 0 && (
              <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30 text-[10px]">
                {newContactsCount} novih
              </Badge>
            )}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Zakup prostora</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold">{rentals.length}</span>
            {newRentalsCount > 0 && (
              <Badge className="bg-emerald-500/15 text-emerald-600 border-emerald-500/30 text-[10px]">
                {newRentalsCount} novih
              </Badge>
            )}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Newsletter pretplatnici</div>
          <div className="mt-1 text-2xl font-display font-bold">{subscribers.length}</div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pretraži po imenu, email adresi, temi ili organizaciji..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Tabs defaultValue="contact" className="space-y-4">
        <TabsList className="w-full justify-start h-11 p-1 gap-1 overflow-x-auto">
          <TabsTrigger value="contact" className="gap-2">
            <Mail className="h-4 w-4" />
            Kontakt poruke ({filteredContacts.length})
          </TabsTrigger>
          <TabsTrigger value="rental" className="gap-2">
            <Building2 className="h-4 w-4" />
            Zakup prostora ({filteredRentals.length})
          </TabsTrigger>
          <TabsTrigger value="newsletter" className="gap-2">
            <Newspaper className="h-4 w-4" />
            Newsletter ({filteredSubscribers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contact" className="space-y-3">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={exportContactsCsv} disabled={filteredContacts.length === 0} className="gap-2">
              <Download className="h-4 w-4" />
              Izvezi CSV
            </Button>
          </div>
          <div className="rounded-xl border bg-card overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Datum</TableHead>
                  <TableHead>Pošiljalac</TableHead>
                  <TableHead>Tema</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Akcije</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-28 text-center text-muted-foreground">
                      {loading ? "Učitavanje..." : "Nema kontakt poruka."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(c.created_at).toLocaleDateString("sr-RS")}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{c.name}</div>
                        <div className="text-xs text-muted-foreground">{c.email}</div>
                      </TableCell>
                      <TableCell className="text-sm">{c.topic}</TableCell>
                      <TableCell>{renderStatus(c.status)}</TableCell>
                      <TableCell className="text-right space-x-1 whitespace-nowrap">
                        <Button variant="ghost" size="icon" onClick={() => openContact(c)} title="Detalji">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => removeContact(c.id)} title="Obriši" className="text-rose-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="rental" className="space-y-3">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={exportRentalsCsv} disabled={filteredRentals.length === 0} className="gap-2">
              <Download className="h-4 w-4" />
              Izvezi CSV
            </Button>
          </div>
          <div className="rounded-xl border bg-card overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Termin</TableHead>
                  <TableHead>Organizacija</TableHead>
                  <TableHead>Prostor / Tip</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Akcije</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRentals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-28 text-center text-muted-foreground">
                      {loading ? "Učitavanje..." : "Nema upita za zakup prostora."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRentals.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs font-mono whitespace-nowrap">{r.date_from}</TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{r.organization}</div>
                        <div className="text-xs text-muted-foreground">{r.contact_name} • {r.email}</div>
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>{r.space_slug}</div>
                        <div className="text-xs text-muted-foreground">{r.event_type}</div>
                      </TableCell>
                      <TableCell>{renderStatus(r.status)}</TableCell>
                      <TableCell className="text-right space-x-1 whitespace-nowrap">
                        <Button variant="ghost" size="icon" onClick={() => openRental(r)} title="Detalji">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => removeRental(r.id)} title="Obriši" className="text-rose-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="newsletter" className="space-y-3">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={exportNewsletterCsv} disabled={filteredSubscribers.length === 0} className="gap-2">
              <Download className="h-4 w-4" />
              Izvezi CSV
            </Button>
          </div>
          <div className="rounded-xl border bg-card overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email adresa</TableHead>
                  <TableHead>Izvor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Datum prijave</TableHead>
                  <TableHead className="text-right">Akcije</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubscribers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-28 text-center text-muted-foreground">
                      {loading ? "Učitavanje..." : "Nema newsletter pretplatnika."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubscribers.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium text-sm">{s.email}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{s.source}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {s.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(s.created_at).toLocaleString("sr-RS")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => removeSubscriber(s.id)} title="Ukloni" className="text-rose-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Contact Inquiry Dialog */}
      <Dialog open={!!activeContact} onOpenChange={(o) => !o && setActiveContact(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{activeContact?.topic}</DialogTitle>
            <DialogDescription>
              {activeContact?.name} • {activeContact?.email}
            </DialogDescription>
          </DialogHeader>
          {activeContact && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                {activeContact.message}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Status</label>
                <Select value={statusDraft} onValueChange={(v) => setStatusDraft(v as InquiryStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEW">Novo</SelectItem>
                    <SelectItem value="IN_REVIEW">U obradi</SelectItem>
                    <SelectItem value="ANSWERED">Odgovoreno</SelectItem>
                    <SelectItem value="ARCHIVED">Arhivirano</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Interna napomena</label>
                <Textarea value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} rows={3} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveContact(null)}>Zatvori</Button>
            <Button onClick={saveContact} disabled={saving}>{saving ? "Čuvanje..." : "Sačuvaj"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Space Rental Inquiry Dialog */}
      <Dialog open={!!activeRental} onOpenChange={(o) => !o && setActiveRental(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{activeRental?.organization}</DialogTitle>
            <DialogDescription>
              {activeRental?.contact_name} • {activeRental?.email} • {activeRental?.phone}
            </DialogDescription>
          </DialogHeader>
          {activeRental && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs rounded-lg border bg-muted/40 p-3">
                <div><strong>Prostor:</strong> {activeRental.space_slug}</div>
                <div><strong>Termin:</strong> {activeRental.date_from}</div>
                <div><strong>Tip:</strong> {activeRental.event_type}</div>
                <div><strong>Učesnici:</strong> {activeRental.attendees ?? "N/A"}</div>
              </div>
              {activeRental.message && (
                <div className="rounded-lg border bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                  {activeRental.message}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs font-medium">Status</label>
                <Select value={statusDraft} onValueChange={(v) => setStatusDraft(v as InquiryStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEW">Novo</SelectItem>
                    <SelectItem value="IN_REVIEW">U obradi</SelectItem>
                    <SelectItem value="ANSWERED">Odgovoreno</SelectItem>
                    <SelectItem value="ARCHIVED">Arhivirano</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium">Interna napomena</label>
                <Textarea value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} rows={3} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveRental(null)}>Zatvori</Button>
            <Button onClick={saveRental} disabled={saving}>{saving ? "Čuvanje..." : "Sačuvaj"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
