import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { ExhibitorLayout } from "@/components/layout/ExhibitorLayout";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { getEvents, getUpcomingEvents } from "@/lib/api/events";
import { getExhibitorSettings } from "@/lib/api/exhibitorSettings";
import { submitExhibitorApplication, ExhibitorApplication } from "@/lib/api/exhibitorApplications";
import { 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  Printer, 
  FileText, 
  Zap, 
  Droplets, 
  Wifi, 
  ArrowRight,
  ShieldCheck
} from "lucide-react";

const FALLBACK_TITLE = "Prijava za učešće — Šumadija sajam Kragujevac";
const FALLBACK_DESC =
  "Elektronska prijava izlagača za manifestacije Šumadija sajma — izbor manifestacije, tipa i površine izlagačkog prostora.";

export const Route = createFileRoute("/izlagaci/prijava")({
  loader: async () => {
    const [settings, upcomingEvents] = await Promise.all([
      getExhibitorSettings("sr-Latn"),
      getUpcomingEvents(undefined, "sr-Latn"),
    ]);
    const events =
      upcomingEvents && upcomingEvents.length > 0
        ? upcomingEvents
        : (await getEvents("sr-Latn")).filter((e) => e.status !== "zavrsen");
    return { 
      settings: settings?.translation,
      events: events || []
    };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.settings?.meta_title || FALLBACK_TITLE;
    const desc = loaderData?.settings?.meta_description || FALLBACK_DESC;
    return {
      meta: [
        { title: title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

const schema = z.object({
  company: z.string().trim().min(2, "Unesite naziv firme.").max(120),
  pib: z.string().trim().min(8, "PIB mora imati najmanje 8 cifara.").max(20),
  maticniBroj: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().min(2, "Unesite adresu sedišta.").max(120),
  city: z.string().trim().min(2, "Unesite grad.").max(80),
  contact: z.string().trim().min(2, "Unesite ime i prezime kontakt osobe.").max(120),
  email: z.string().trim().email("Unesite ispravnu e-mail adresu.").max(255),
  phone: z.string().trim().min(6, "Unesite broj telefona.").max(40),
  website: z.string().trim().max(120).optional().or(z.literal("")),
  eventSlug: z.string().min(1, "Izaberite manifestaciju."),
  indoorArea: z.coerce.number().min(0).default(0),
  outdoorArea: z.coerce.number().min(0).default(0),
  standType: z.string().default("standard"),
  electricityNeeded: z.boolean().default(false),
  electricityPower: z.string().optional(),
  waterNeeded: z.boolean().default(false),
  internetNeeded: z.boolean().default(false),
  activity: z.string().trim().max(1000).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Neophodna je saglasnost sa uslovima." }) }),
});

type Errors = Partial<Record<string, string>>;

export function Page() {
  const { settings, events } = Route.useLoaderData();
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<ExhibitorApplication | null>(null);

  // Live Pricing State
  const [indoorSqm, setIndoorSqm] = useState<number>(12);
  const [outdoorSqm, setOutdoorSqm] = useState<number>(0);
  const [hasElectricity, setHasElectricity] = useState<boolean>(true);
  const [hasWater, setHasWater] = useState<boolean>(false);
  const [hasInternet, setHasInternet] = useState<boolean>(false);

  // Price Calculation constants (in RSD)
  const PRICE_INDOOR_SQM = 3500;
  const PRICE_OUTDOOR_SQM = 1800;
  const PRICE_ELECTRICITY = 5500;
  const PRICE_WATER = 4000;
  const PRICE_INTERNET = 3000;

  const estimatedTotal = 
    (indoorSqm * PRICE_INDOOR_SQM) +
    (outdoorSqm * PRICE_OUTDOOR_SQM) +
    (hasElectricity ? PRICE_ELECTRICITY : 0) +
    (hasWater ? PRICE_WATER : 0) +
    (hasInternet ? PRICE_INTERNET : 0);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      company: form.get("company"),
      pib: form.get("pib"),
      maticniBroj: form.get("maticniBroj"),
      address: form.get("address"),
      city: form.get("city"),
      contact: form.get("contact"),
      email: form.get("email"),
      phone: form.get("phone"),
      website: form.get("website"),
      eventSlug: form.get("eventSlug"),
      indoorArea: form.get("indoorArea"),
      outdoorArea: form.get("outdoorArea"),
      standType: form.get("standType"),
      electricityNeeded: form.get("electricityNeeded") === "on",
      electricityPower: form.get("electricityPower"),
      waterNeeded: form.get("waterNeeded") === "on",
      internetNeeded: form.get("internetNeeded") === "on",
      activity: form.get("activity"),
      consent: form.get("consent") === "on",
    });

    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Molimo proverite označena polja u formularu.");
      return;
    }

    if (parsed.data.indoorArea === 0 && parsed.data.outdoorArea === 0) {
      setErrors({ indoorArea: "Morate uneti kvadraturu unutrašnjeg ili spoljašnjeg prostora." });
      toast.error("Navedite željenu površinu prostora.");
      return;
    }

    const selectedEvent = events.find((ev) => ev.slug === parsed.data.eventSlug);
    const eventTitle = selectedEvent?.title || parsed.data.eventSlug;

    setIsSubmitting(true);
    const { data, error } = await submitExhibitorApplication({
      event_id: selectedEvent?.id || null,
      event_slug: parsed.data.eventSlug,
      event_title: eventTitle,
      company_name: parsed.data.company,
      pib: parsed.data.pib,
      maticni_broj: parsed.data.maticniBroj || null,
      address: parsed.data.address,
      city: parsed.data.city,
      postal_code: null,
      country: "Srbija",
      contact_person: parsed.data.contact,
      email: parsed.data.email,
      phone: parsed.data.phone,
      website: parsed.data.website || null,
      activity_description: parsed.data.activity || null,
      indoor_area_sqm: parsed.data.indoorArea,
      outdoor_area_sqm: parsed.data.outdoorArea,
      stand_construction_type: parsed.data.standType,
      electricity_needed: parsed.data.electricityNeeded,
      electricity_power: parsed.data.electricityPower || null,
      water_needed: parsed.data.waterNeeded,
      internet_needed: parsed.data.internetNeeded,
      additional_equipment: [],
      notes: null,
      estimated_total: estimatedTotal,
    });

    setIsSubmitting(false);

    if (error || !data) {
      toast.error("Došlo je do greške prilikom slanja prijave. Pokušajte ponovo.");
      return;
    }

    setErrors({});
    setSubmittedApp(data);
    toast.success("Vaša prijava je uspešno zabeležena u sistemu!");
  };

  const title = settings?.meta_title || FALLBACK_TITLE;
  const desc = settings?.meta_description || FALLBACK_DESC;

  return (
    <ExhibitorLayout title={title} description={desc}>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {submittedApp ? (
            <div className="border rounded-2xl bg-card p-6 sm:p-8 shadow-sm print:border-none print:shadow-none space-y-6">
              <div className="flex items-center gap-3 text-emerald-600 border-b pb-4">
                <CheckCircle2 className="h-8 w-8 shrink-0" />
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                    Prijava je uspešno evidentirana
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Broj prijave: <strong className="font-mono text-foreground">#SS-{submittedApp.id.slice(0, 8).toUpperCase()}</strong>
                  </p>
                </div>
              </div>

              <div className="text-sm space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Hvala na interesovanju za učešće na manifestaciji <strong>{submittedApp.event_title}</strong>. 
                  Služba komercijale Šumadija sajma će pregledati vašu specifikaciju i poslati zvaničan predračun i ugovor na email <strong>{submittedApp.email}</strong>.
                </p>

                <div className="p-4 rounded-xl bg-muted/40 border space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-accent">Pregled podnete prijave</h4>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Izlagač:</span> <strong>{submittedApp.company_name}</strong></div>
                    <div><span className="text-muted-foreground">PIB:</span> <span className="font-mono">{submittedApp.pib}</span></div>
                    <div><span className="text-muted-foreground">Kontakt:</span> {submittedApp.contact_person} ({submittedApp.phone})</div>
                    <div><span className="text-muted-foreground">Sedište:</span> {submittedApp.address}, {submittedApp.city}</div>
                    <div><span className="text-muted-foreground">Zatvoreni prostor:</span> <strong>{submittedApp.indoor_area_sqm} m²</strong></div>
                    <div><span className="text-muted-foreground">Otvoreni prostor:</span> <strong>{submittedApp.outdoor_area_sqm} m²</strong></div>
                    <div><span className="text-muted-foreground">Priključak struje:</span> {submittedApp.electricity_needed ? "Da" : "Ne"}</div>
                    <div><span className="text-muted-foreground">Priključak vode / Net:</span> {submittedApp.water_needed ? "Voda: Da" : "Voda: Ne"} | {submittedApp.internet_needed ? "Net: Da" : "Net: Ne"}</div>
                  </div>
                  <div className="pt-2 border-t flex justify-between items-center text-sm font-bold">
                    <span>Okvirni procenjeni iznos:</span>
                    <span className="text-accent">{new Intl.NumberFormat("sr-RS").format(submittedApp.estimated_total)} RSD</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 print:hidden">
                <Button 
                  onClick={() => window.print()}
                  variant="outline" 
                  className="gap-2"
                >
                  <Printer className="h-4 w-4" />
                  Odštampaj potvrdu (PDF)
                </Button>
                <Button 
                  variant="secondary"
                  onClick={() => setSubmittedApp(null)}
                >
                  Nova prijava
                </Button>
                <Button asChild className="ml-auto">
                  <Link to="/dogadjaji">
                    Pogledajte kalendar <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-8">
              {/* 1. Company Information */}
              <fieldset className="space-y-6">
                <legend className="label-caps text-accent flex items-center gap-2">
                  <Building2 className="h-4 w-4" /> 1. Podaci o kompaniji izlagaču
                </legend>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field id="company" label="Puni naziv firme" required error={errors["company"]}>
                    {(p) => <input {...p} name="company" placeholder="npr. AgroInvest DOO" maxLength={120} />}
                  </Field>
                  <Field id="pib" label="PIB (Poreski identifikacioni broj)" required error={errors["pib"]}>
                    {(p) => <input {...p} name="pib" placeholder="npr. 104567890" maxLength={20} />}
                  </Field>
                  <Field id="maticniBroj" label="Matični broj" hint="Opciono" error={errors["maticniBroj"]}>
                    {(p) => <input {...p} name="maticniBroj" placeholder="npr. 20123456" maxLength={20} />}
                  </Field>
                  <Field id="city" label="Grad i poštanski broj" required error={errors["city"]}>
                    {(p) => <input {...p} name="city" placeholder="npr. Kragujevac, 34000" maxLength={80} />}
                  </Field>
                  <Field id="address" label="Ulica i broj sedišta" required error={errors["address"]}>
                    {(p) => <input {...p} name="address" placeholder="npr. Save Kovačevića 12" maxLength={120} />}
                  </Field>
                  <Field id="website" label="Veb sajt" hint="Opciono" error={errors["website"]}>
                    {(p) => <input {...p} name="website" placeholder="www.vasafirma.rs" maxLength={120} />}
                  </Field>
                </div>
              </fieldset>

              {/* 2. Contact Information */}
              <fieldset className="space-y-6 border-t pt-8">
                <legend className="label-caps text-accent flex items-center gap-2">
                  <Phone className="h-4 w-4" /> 2. Ovlašćeno kontakt lice
                </legend>
                <div className="grid gap-5 md:grid-cols-3">
                  <Field id="contact" label="Ime i prezime" required error={errors["contact"]}>
                    {(p) => <input {...p} name="contact" placeholder="npr. Marko Petrović" maxLength={120} />}
                  </Field>
                  <Field id="email" label="Zvanični e-mail" required error={errors["email"]}>
                    {(p) => <input {...p} name="email" type="email" placeholder="marko@firma.rs" maxLength={255} />}
                  </Field>
                  <Field id="phone" label="Kontakt telefon" required error={errors["phone"]}>
                    {(p) => <input {...p} name="phone" placeholder="060/123-4567" maxLength={40} />}
                  </Field>
                </div>
              </fieldset>

              {/* 3. Event & Space Requirements */}
              <fieldset className="space-y-6 border-t pt-8">
                <legend className="label-caps text-accent flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> 3. Izbor manifestacije i izlagačkog prostora
                </legend>
                
                <Field id="eventSlug" label="Izaberite sajam / manifestaciju" required error={errors["eventSlug"]}>
                  {(p) => (
                    <select {...p} name="eventSlug" defaultValue={events[0]?.slug || ""}>
                      <option value="" disabled>Izaberite manifestaciju iz kalendara</option>
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.slug}>
                          {ev.title} {ev.startDate ? `(${new Date(ev.startDate).toLocaleDateString("sr-RS")})` : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>

                <div className="grid gap-5 md:grid-cols-3">
                  <Field 
                    id="indoorArea" 
                    label="Zatvoreni prostor u hali (m²)" 
                    hint="Cena ~3.500 RSD/m²"
                    error={errors["indoorArea"]}
                  >
                    {(p) => (
                      <input 
                        {...p} 
                        name="indoorArea" 
                        type="number" 
                        min="0"
                        value={indoorSqm}
                        onChange={(e) => setIndoorSqm(Number(e.target.value) || 0)}
                      />
                    )}
                  </Field>

                  <Field 
                    id="outdoorArea" 
                    label="Otvoreni spoljašnji prostor (m²)" 
                    hint="Cena ~1.800 RSD/m²"
                    error={errors["outdoorArea"]}
                  >
                    {(p) => (
                      <input 
                        {...p} 
                        name="outdoorArea" 
                        type="number" 
                        min="0"
                        value={outdoorSqm}
                        onChange={(e) => setOutdoorSqm(Number(e.target.value) || 0)}
                      />
                    )}
                  </Field>

                  <Field id="standType" label="Uređenje štanda" error={errors["standType"]}>
                    {(p) => (
                      <select {...p} name="standType" defaultValue="standard">
                        <option value="standard">Standardna tipska konstrukcija</option>
                        <option value="none">Samo neuređen prostor (sopstvena montaža)</option>
                        <option value="exclusive">Ekskluzivno projektovano uređenje</option>
                      </select>
                    )}
                  </Field>
                </div>

                {/* Technical utilities */}
                <div className="rounded-xl border bg-muted/20 p-5 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    Tehnički priključci
                  </span>
                  <div className="grid sm:grid-cols-3 gap-4 text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="electricityNeeded" 
                        checked={hasElectricity} 
                        onChange={(e) => setHasElectricity(e.target.checked)}
                        className="h-4 w-4 rounded accent-accent" 
                      />
                      <span>Priključak struje (~5.500 RSD)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="waterNeeded" 
                        checked={hasWater} 
                        onChange={(e) => setHasWater(e.target.checked)}
                        className="h-4 w-4 rounded accent-accent" 
                      />
                      <span>Priključak vode (~4.000 RSD)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        name="internetNeeded" 
                        checked={hasInternet} 
                        onChange={(e) => setHasInternet(e.target.checked)}
                        className="h-4 w-4 rounded accent-accent" 
                      />
                      <span>Namenski internet (~3.000 RSD)</span>
                    </label>
                  </div>
                </div>

                <Field
                  id="activity"
                  label="Delatnost i kratak opis eksponata"
                  error={errors["activity"]}
                  hint="Navedite grupe proizvoda ili usluga koje planirate da izložite."
                >
                  {(p) => <textarea {...p} name="activity" rows={3} maxLength={1000} placeholder="npr. Poljoprivredna mehanizacija, rezervni delovi i prateća oprema..." />}
                </Field>
              </fieldset>

              {/* Consent & Submit */}
              <div className="border-t pt-8 space-y-6">
                <label className="flex items-start gap-3 text-sm text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    name="consent"
                    defaultChecked
                    className="mt-1 h-4 w-4 rounded accent-accent"
                  />
                  <span>
                    {settings?.consent_text || "Potvrđujem tačnost unetih podataka i saglasan/na sam sa opštim uslovima izlaganja Šumadija sajma."}
                  </span>
                </label>
                {errors["consent"] && (
                  <p className="text-xs font-medium text-destructive">{errors["consent"]}</p>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 rounded-2xl bg-surface border">
                  <div>
                    <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Okvirni proračun prijave:</span>
                    <div className="text-2xl font-bold font-display text-accent">
                      {new Intl.NumberFormat("sr-RS").format(estimatedTotal)} RSD
                      <span className="text-xs font-normal text-muted-foreground ml-2">+ PDV</span>
                    </div>
                  </div>

                  <Button type="submit" size="lg" disabled={isSubmitting} className="h-12 px-8 font-bold">
                    {isSubmitting ? "Slanje prijave..." : (settings?.submit_button_text || "Pošaljite zvaničnu prijavu")}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Sidebar Info */}
        <aside className="min-w-0 space-y-8 lg:border-l lg:pl-10">
          <div>
            <h2 className="label-caps text-accent">{settings?.sidebar_service_title || "Služba za izlagače"}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href={`tel:${(settings?.sidebar_phone || site.phone).replace(/\s/g, "")}`} className="hover:text-accent font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4 text-accent shrink-0" />
                  {settings?.sidebar_phone || site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings?.sidebar_email || site.email}`} className="hover:text-accent flex items-center gap-2">
                  <Mail className="h-4 w-4 text-accent shrink-0" />
                  {settings?.sidebar_email || site.email}
                </a>
              </li>
              <li className="text-muted-foreground text-xs">{settings?.sidebar_hours || site.workingHours}</li>
            </ul>
          </div>

          <div className="border-t pt-8">
            <h2 className="label-caps text-accent">{settings?.sidebar_pre_title || "Informacije za izlagače"}</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>Prijave se primaju do popune kapaciteta hala.</span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>
                  Pogledajte{" "}
                  <Link to="/izlagaci/uredjenje" className="font-medium text-foreground hover:text-accent underline">
                    tehničke uslove izlaganja
                  </Link>{" "}
                  za detalje o visinama štandova i montaži.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <FileText className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <span>
                  Želite ugovor-prijavu u PDF formatu?{" "}
                  <Link to="/izlagaci" hash="prijavni-obrasci" className="font-medium text-foreground hover:text-accent underline">
                    Preuzmite PDF obrasce
                  </Link>{" "}
                  za overu pečatom i slanje poštom ili e-mailom.
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </ExhibitorLayout>
  );
}
