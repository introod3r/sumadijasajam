import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { venueSpaces } from "@/data/venue";
import { site } from "@/data/site";
import conferenceHall from "@/assets/conference-hall.jpg";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import { submitSpaceRentalInquiry } from "@/lib/api/inquiries";

const TITLE = "Zakup prostora — Šumadija sajam Kragujevac";
const DESC =
  "Upit za zakup hala, kongresne sale i otvorenih platoa Šumadija sajma za sajmove, konferencije, prezentacije i druge događaje.";

export const Route = createFileRoute("/prostor/zakup")({
  loader: async () => {
    const page = await getPageBySlug("prostor-zakup", "sr-Latn");
    return { page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || TITLE;
    const desc = loaderData?.page?.translation?.seo_metadata?.description || DESC;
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
  organization: z.string().trim().min(2, "Unesite naziv organizacije.").max(120),
  contact: z.string().trim().min(2, "Unesite ime i prezime.").max(120),
  email: z.string().trim().email("Unesite ispravnu e-mail adresu.").max(255),
  phone: z.string().trim().min(6, "Unesite broj telefona.").max(40),
  space: z.string().min(1, "Izaberite prostor."),
  eventType: z.string().trim().min(2, "Unesite tip događaja.").max(120),
  dateFrom: z.string().min(1, "Izaberite željeni termin."),
  attendees: z.string().trim().max(10).optional().or(z.literal("")),
  message: z.string().trim().max(800).optional().or(z.literal("")),
});

type Errors = Partial<Record<string, string>>;

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Zakup prostora i organizacija događaja";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    const parsed = schema.safeParse(Object.fromEntries(f.entries()));
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Proverite označena polja u formularu.");
      return;
    }
    setErrors({});
    setSubmitting(true);
    const { error } = await submitSpaceRentalInquiry({
      organization: parsed.data.organization,
      contact_name: parsed.data.contact,
      email: parsed.data.email,
      phone: parsed.data.phone,
      space_slug: parsed.data.space,
      event_type: parsed.data.eventType,
      date_from: parsed.data.dateFrom,
      attendees: parsed.data.attendees,
      message: parsed.data.message,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Greška pri slanju upita. Pokušajte ponovo.");
      return;
    }
    formEl.reset();
    setDone(true);
    toast.success("Upit je poslat i zabeležen.");
  };

  return (
    <>
      <PageHero
        label="Prostor"
        title={pageTitle}
        description={pageDesc}
        image={conferenceHall}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Prostor", to: "/prostor" },
          { label: "Zakup" },
        ]}
      />

      {isVisualBlocksArray(blocks) ? (
        <BlocksRenderer blocks={blocks} />
      ) : blocks.length > 2 ? (
        <Section tone="surface" className="border-b">
          <div className="max-w-5xl mx-auto">
            <BlocksRenderer blocks={blocks} />
          </div>
        </Section>
      ) : null}

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {done ? (
              <div className="border-l-2 border-accent bg-surface p-8">
                <h2 className="text-h3">Upit je poslat</h2>
                <p className="measure mt-3 text-muted-foreground">
                  Kontaktiraćemo vas sa potvrdom raspoloživosti termina i ponudom u roku od dva
                  radna dana.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild>
                    <Link to="/prostor">Pregled prostora</Link>
                  </Button>
                  <Button variant="outline" onClick={() => setDone(false)}>
                    Novi upit
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-8">
                <fieldset className="space-y-6">
                  <legend className="label-caps text-accent">Podnosilac upita</legend>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field
                      id="organization"
                      label="Organizacija"
                      required
                      error={errors["organization"]}
                    >
                      {(p) => <input {...p} name="organization" maxLength={120} />}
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
                  <legend className="label-caps text-accent">Detalji događaja</legend>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field id="space" label="Prostor" required error={errors["space"]}>
                      {(p) => (
                        <select {...p} name="space" defaultValue="">
                          <option value="" disabled>
                            Izaberite prostor
                          </option>
                          {venueSpaces.map((s) => (
                            <option key={s.id} value={s.slug}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field id="eventType" label="Tip događaja" required error={errors["eventType"]}>
                      {(p) => (
                        <input
                          {...p}
                          name="eventType"
                          maxLength={120}
                          placeholder="Konferencija, sajam, prezentacija…"
                        />
                      )}
                    </Field>
                    <Field id="dateFrom" label="Željeni termin" required error={errors["dateFrom"]}>
                      {(p) => <input {...p} name="dateFrom" type="date" />}
                    </Field>
                    <Field
                      id="attendees"
                      label="Očekivani broj učesnika"
                      error={errors["attendees"]}
                    >
                      {(p) => <input {...p} name="attendees" inputMode="numeric" maxLength={10} />}
                    </Field>
                  </div>
                  <Field
                    id="message"
                    label="Dodatni zahtevi"
                    error={errors["message"]}
                    hint="Tehnika, raspored sedenja, ugostiteljstvo — najviše 800 karaktera."
                  >
                    {(p) => <textarea {...p} name="message" rows={5} maxLength={800} />}
                  </Field>
                </fieldset>

                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? "Slanje..." : "Pošaljite upit"}
                </Button>
              </form>
            )}
          </div>

          <aside className="min-w-0 space-y-8 lg:border-l lg:pl-10">
            <div>
              <p className="label-caps text-accent">Direktan kontakt</p>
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
              <p className="label-caps text-accent">Raspoloživi prostori</p>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                {venueSpaces.map((s) => (
                  <li key={s.id} className="border-b pb-3 last:border-b-0 last:pb-0">
                    <span className="font-medium text-foreground">{s.name}</span> — {s.summary}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
