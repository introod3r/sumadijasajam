import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Container } from "@/components/layout/Section";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { getEvents, getUpcomingEvents } from "@/lib/api/events";
import { submitAccreditation, VisitorAccreditation, AccreditationType } from "@/lib/api/accreditations";
import { 
  IdCard, 
  CheckCircle2, 
  QrCode, 
  Printer, 
  Newspaper, 
  Briefcase, 
  ShieldCheck,
  Building2,
  Calendar
} from "lucide-react";

export const Route = createFileRoute("/posetioci/akreditacija")({
  loader: async () => {
    const upcomingEvents = await getUpcomingEvents(undefined, "sr-Latn");
    const events =
      upcomingEvents && upcomingEvents.length > 0
        ? upcomingEvents
        : (await getEvents("sr-Latn")).filter((e) => e.status !== "zavrsen");
    return { events: events || [] };
  },
  head: () => ({
    meta: [
      { title: "Medijske i B2B Akreditacije — Šumadija sajam Kragujevac" },
      { name: "description", content: "Online akreditacija za novinare, fotoreportere i stručne poslovne posetioce sajamskih manifestacija." },
    ],
  }),
  component: AccreditationPage,
});

const schema = z.object({
  fullName: z.string().trim().min(2, "Unesite vaše ime i prezime.").max(100),
  email: z.string().trim().email("Unesite ispravnu e-mail adresu.").max(255),
  phone: z.string().trim().min(6, "Unesite broj telefona.").max(40),
  type: z.enum(["MEDIA", "B2B", "VIP", "DELEGATION"]),
  companyOrMedia: z.string().trim().min(2, "Unesite naziv medijske kuće ili kompanije.").max(120),
  jobTitle: z.string().trim().max(80).optional().or(z.literal("")),
  pressCard: z.string().trim().max(50).optional().or(z.literal("")),
  eventSlug: z.string().min(1, "Izaberite manifestaciju."),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

type Errors = Partial<Record<string, string>>;

function AccreditationPage() {
  const { events } = Route.useLoaderData();
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accreditation, setAccreditation] = useState<VisitorAccreditation | null>(null);
  const [selectedType, setSelectedType] = useState<AccreditationType>("MEDIA");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      fullName: form.get("fullName"),
      email: form.get("email"),
      phone: form.get("phone"),
      type: form.get("type"),
      companyOrMedia: form.get("companyOrMedia"),
      jobTitle: form.get("jobTitle"),
      pressCard: form.get("pressCard"),
      eventSlug: form.get("eventSlug"),
      notes: form.get("notes"),
    });

    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Molimo ispravite označena polja.");
      return;
    }

    const selectedEvent = events.find((ev) => ev.slug === parsed.data.eventSlug);
    const eventTitle = selectedEvent?.title || parsed.data.eventSlug;

    setIsSubmitting(true);
    const { data, error } = await submitAccreditation({
      event_id: selectedEvent?.id || null,
      event_title: eventTitle,
      type: parsed.data.type as AccreditationType,
      full_name: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company_or_media: parsed.data.companyOrMedia,
      job_title: parsed.data.jobTitle || null,
      press_card_number: parsed.data.pressCard || null,
      notes: parsed.data.notes || null,
      status: "APPROVED",
    });

    setIsSubmitting(false);

    if (error || !data) {
      toast.error("Greška pri slanju zahteva. Pokušajte ponovo.");
      return;
    }

    setErrors({});
    setAccreditation(data);
    toast.success("Vaša akreditacija je uspešno generisana!");
  };

  return (
    <div className="py-12 md:py-20">
      <Container className="max-w-4xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="label-caps text-accent mb-2 block font-bold">Posetioci i Mediji</span>
          <h1 className="text-display text-3xl sm:text-4xl font-bold tracking-tight">
            Akreditacija za Sajam
          </h1>
          <p className="text-muted-foreground mt-3 text-sm sm:text-base leading-relaxed">
            Izdavanje zvaničnih novinarskih akreditacija i B2B poslovnih propusnica za sajamske manifestacije Šumadija sajma.
          </p>
        </div>

        {accreditation ? (
          <div className="max-w-xl mx-auto bg-card border rounded-2xl p-8 text-center space-y-6 shadow-sm print:border-none print:shadow-none">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-2xl font-bold font-display text-foreground">
                Akreditacija je Odobrena
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                Predočite ovu digitalnu propusnicu ili QR kod na ulazu sajma
              </p>
            </div>

            {/* Pass Card */}
            <div className="p-6 rounded-2xl bg-surface border text-center space-y-4">
              <div className="w-36 h-36 bg-white p-3 rounded-xl border mx-auto flex flex-col items-center justify-center shadow-xs">
                <QrCode className="h-20 w-20 text-[#0C2A1E]" />
                <span className="font-mono text-xs font-bold text-[#0C2A1E] mt-1">{accreditation.qr_code_token}</span>
              </div>

              <div>
                <h3 className="text-xl font-bold font-display text-foreground">{accreditation.full_name}</h3>
                <p className="text-sm font-semibold text-accent">{accreditation.company_or_media}</p>
                {accreditation.job_title && <p className="text-xs text-muted-foreground">{accreditation.job_title}</p>}
              </div>

              <div className="pt-3 border-t text-xs text-muted-foreground space-y-1">
                <div>Manifestacija: <strong className="text-foreground">{accreditation.event_title}</strong></div>
                <div>Status propusnice: <strong className="text-emerald-600">Aktivna / Besplatan prolaz</strong></div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2 print:hidden">
              <Button onClick={() => window.print()} className="gap-2">
                <Printer className="h-4 w-4" /> Odštampaj propusnicu (PDF)
              </Button>
              <Button variant="outline" onClick={() => setAccreditation(null)}>
                Nova akreditacija
              </Button>
            </div>
          </div>
        ) : (
          <div className="bg-card border rounded-2xl p-6 sm:p-10 shadow-sm">
            <form onSubmit={onSubmit} noValidate className="space-y-8">
              {/* Type Selection */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-accent block mb-3">
                  Izaberite kategoriju propusnice:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: "MEDIA", label: "Novinar / Press", icon: Newspaper },
                    { id: "B2B", label: "B2B Posetilac", icon: Briefcase },
                    { id: "VIP", label: "VIP Zvanica", icon: ShieldCheck },
                    { id: "DELEGATION", label: "Delegacija", icon: Building2 },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = selectedType === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedType(t.id as AccreditationType)}
                        className={`p-4 rounded-xl border text-center flex flex-col items-center gap-2 transition-all ${
                          isSelected
                            ? "border-accent bg-accent/10 text-accent font-bold shadow-xs"
                            : "border-border bg-surface hover:border-accent/40 text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="text-xs">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
                <input type="hidden" name="type" value={selectedType} />
              </div>

              {/* Event selection */}
              <Field id="eventSlug" label="Izaberite sajam / manifestaciju" required error={errors["eventSlug"]}>
                {(p) => (
                  <select {...p} name="eventSlug" defaultValue={events[0]?.slug || ""}>
                    <option value="" disabled>Izaberite manifestaciju</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.slug}>
                        {ev.title} {ev.startDate ? `(${new Date(ev.startDate).toLocaleDateString("sr-RS")})` : ""}
                      </option>
                    ))}
                  </select>
                )}
              </Field>

              {/* Personal Details */}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="fullName" label="Ime i prezime" required error={errors["fullName"]}>
                  {(p) => <input {...p} name="fullName" placeholder="npr. Ana Jovanović" maxLength={100} />}
                </Field>
                <Field id="email" label="Zvanični e-mail" required error={errors["email"]}>
                  {(p) => <input {...p} name="email" type="email" placeholder="ana@medij.rs" maxLength={255} />}
                </Field>
                <Field id="phone" label="Kontakt telefon" required error={errors["phone"]}>
                  {(p) => <input {...p} name="phone" placeholder="060/123-4567" maxLength={40} />}
                </Field>
                <Field 
                  id="companyOrMedia" 
                  label={selectedType === "MEDIA" ? "Naziv medijske kuće / portala" : "Naziv preduzeća / institucije"} 
                  required 
                  error={errors["companyOrMedia"]}
                >
                  {(p) => <input {...p} name="companyOrMedia" placeholder="npr. Radio Televizija Kragujevac" maxLength={120} />}
                </Field>
                <Field id="jobTitle" label="Funkcija / Zvanje" hint="Opciono" error={errors["jobTitle"]}>
                  {(p) => <input {...p} name="jobTitle" placeholder="npr. Novinar, Urednik, Komercijalni direktor" maxLength={80} />}
                </Field>
                {selectedType === "MEDIA" && (
                  <Field id="pressCard" label="Broj novinarske legitimacije" hint="Opciono" error={errors["pressCard"]}>
                    {(p) => <input {...p} name="pressCard" placeholder="npr. UNS-1249 / NUNS-4482" maxLength={50} />}
                  </Field>
                )}
              </div>

              <Field id="notes" label="Dodatna napomena" hint="Opciono" error={errors["notes"]}>
                {(p) => <textarea {...p} name="notes" rows={2} maxLength={500} placeholder="Unesite posebne zahteve za snimanje ili intervju..." />}
              </Field>

              <div className="pt-4 border-t flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Akreditacija omogućava besplatan ulaz i pristup press centru.
                </span>
                <Button type="submit" size="lg" disabled={isSubmitting} className="font-bold">
                  {isSubmitting ? "Obrada..." : "Generiši akreditaciju"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </Container>
    </div>
  );
}
