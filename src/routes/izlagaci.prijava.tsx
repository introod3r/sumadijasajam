import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Field, controlClass } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { events } from "@/data/events";
import { site } from "@/data/site";
import hallInterior from "@/assets/hall-interior.jpg";

const TITLE = "Prijava za učešće — Šumadija sajam Kragujevac";
const DESC =
  "Elektronska prijava izlagača za manifestacije Šumadija sajma — izbor manifestacije, tipa i površine izlagačkog prostora.";

export const Route = createFileRoute("/izlagaci/prijava")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Prijava za učešće — Šumadija sajam" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const schema = z.object({
  company: z.string().trim().min(2, "Unesite naziv firme.").max(120),
  pib: z.string().trim().max(20).optional().or(z.literal("")),
  contact: z.string().trim().min(2, "Unesite ime i prezime kontakt osobe.").max(120),
  email: z.string().trim().email("Unesite ispravnu e-mail adresu.").max(255),
  phone: z.string().trim().min(6, "Unesite broj telefona.").max(40),
  event: z.string().min(1, "Izaberite manifestaciju."),
  spaceType: z.string().min(1, "Izaberite tip prostora."),
  area: z.string().trim().min(1, "Unesite željenu površinu.").max(10),
  activity: z.string().trim().max(600).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Neophodna je saglasnost." }) }),
});

type Errors = Partial<Record<string, string>>;

const SPACE_TYPES = [
  "Zatvoreni prostor — Hala A",
  "Zatvoreni prostor — Hala B",
  "Otvoreni izlagački prostor",
  "Kongresna sala / prezentacija",
];

function Page() {
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      company: form.get("company"),
      pib: form.get("pib"),
      contact: form.get("contact"),
      email: form.get("email"),
      phone: form.get("phone"),
      event: form.get("event"),
      spaceType: form.get("spaceType"),
      area: form.get("area"),
      activity: form.get("activity"),
      consent: form.get("consent") === "on",
    });

    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Proverite označena polja u formularu.");
      return;
    }

    setErrors({});
    setDone(true);
    toast.success("Prijava je zabeležena.");
  };

  return (
    <>
      <PageHero
        label="Izlagači"
        title="Prijava za učešće"
        description={DESC}
        image={hallInterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Izlagači", to: "/izlagaci" }, { label: "Prijava" }]}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {done ? (
              <div className="border-l-2 border-accent bg-surface p-8">
                <h2 className="text-h3">Prijava je poslata</h2>
                <p className="measure mt-3 text-muted-foreground">
                  Hvala na interesovanju. Služba za izlagače kontaktiraće vas u roku od dva radna
                  dana radi potvrde termina i rasporeda izlagačkog prostora.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild>
                    <Link to="/dogadjaji">Pogledajte program</Link>
                  </Button>
                  <Button variant="outline" onClick={() => setDone(false)}>
                    Nova prijava
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-8">
                <fieldset className="space-y-6">
                  <legend className="label-caps text-accent">Podaci o izlagaču</legend>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field id="company" label="Naziv firme" required error={errors["company"]}>
                      {(p) => <input {...p} name="company" maxLength={120} />}
                    </Field>
                    <Field id="pib" label="PIB" hint="Opciono" error={errors["pib"]}>
                      {(p) => <input {...p} name="pib" maxLength={20} />}
                    </Field>
                    <Field id="contact" label="Kontakt osoba" required error={errors["contact"]}>
                      {(p) => <input {...p} name="contact" maxLength={120} />}
                    </Field>
                    <Field id="email" label="E-mail" required error={errors["email"]}>
                      {(p) => <input {...p} name="email" type="email" maxLength={255} />}
                    </Field>
                    <Field id="phone" label="Telefon" required error={errors["phone"]}>
                      {(p) => <input {...p} name="phone" maxLength={40} />}
                    </Field>
                  </div>
                </fieldset>

                <fieldset className="space-y-6 border-t pt-8">
                  <legend className="label-caps text-accent">Izlagački prostor</legend>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field id="event" label="Manifestacija" required error={errors["event"]}>
                      {(p) => (
                        <select {...p} name="event" defaultValue="">
                          <option value="" disabled>
                            Izaberite manifestaciju
                          </option>
                          {events.map((ev) => (
                            <option key={ev.id} value={ev.slug}>
                              {ev.title}
                            </option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field id="spaceType" label="Tip prostora" required error={errors["spaceType"]}>
                      {(p) => (
                        <select {...p} name="spaceType" defaultValue="">
                          <option value="" disabled>
                            Izaberite tip prostora
                          </option>
                          {SPACE_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field
                      id="area"
                      label="Željena površina (m²)"
                      required
                      error={errors["area"]}
                      hint="Okvirna vrednost, precizira se u ugovoru."
                    >
                      {(p) => <input {...p} name="area" inputMode="numeric" maxLength={10} />}
                    </Field>
                  </div>
                  <Field
                    id="activity"
                    label="Delatnost i izlagački program"
                    error={errors["activity"]}
                    hint="Najviše 600 karaktera."
                  >
                    {(p) => <textarea {...p} name="activity" rows={5} maxLength={600} />}
                  </Field>
                </fieldset>

                <div className="border-t pt-8">
                  <label className="flex items-start gap-3 text-sm text-muted-foreground">
                    <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-[var(--color-accent)]" />
                    <span>
                      Saglasan/na sam da Šumadija sajam obrađuje unete podatke u svrhu prijave za
                      učešće na manifestaciji.
                    </span>
                  </label>
                  {errors["consent"] ? (
                    <p className="mt-2 text-xs font-medium text-destructive">{errors["consent"]}</p>
                  ) : null}

                  <Button type="submit" size="lg" className="mt-6">
                    Pošaljite prijavu
                  </Button>
                </div>
              </form>
            )}
          </div>

          <aside className="min-w-0 space-y-8 lg:border-l lg:pl-10">
            <div>
              <h2 className="label-caps text-accent">Služba za izlagače</h2>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                    {site.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className="hover:text-accent">
                    {site.email}
                  </a>
                </li>
                <li className="text-muted-foreground">{site.workingHours}</li>
              </ul>
            </div>
            <div className="border-t pt-8">
              <h2 className="label-caps text-accent">Pre prijave</h2>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li>Prijave se primaju do popune kapaciteta, najkasnije 30 dana pre početka.</li>
                <li>
                  <Link to="/izlagaci/tehnicki-uslovi" className="font-medium text-foreground hover:text-accent">
                    Tehnički uslovi izlaganja
                  </Link>{" "}
                  sadrže dozvoljene visine, priključke i termine montaže.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

void controlClass;
