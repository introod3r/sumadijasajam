import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Field } from "@/components/form/Field";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";
import { submitContactInquiry } from "@/lib/api/inquiries";
import venueExterior from "@/assets/hero-venue.jpg";

const TITLE = "Kontakt — Šumadija sajam Kragujevac";
const DESC =
  "Kontakt podaci Šumadija sajma u Kragujevcu — telefon, e-mail, adresa i formular za upite izlagača, posetilaca i medija.";

export const Route = createFileRoute("/kontakt")({
  loader: async () => {
    const page = await getPageBySlug("kontakt", "sr-Latn");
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
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: site.legalName,
            url: "https://sumadijasajam.rs",
            telephone: site.phone,
            email: site.email,
            address: {
              "@type": "PostalAddress",
              streetAddress: "Save Kovačevića bb",
              addressLocality: "Kragujevac",
              postalCode: "34000",
              addressCountry: "RS",
            },
          }),
        },
      ],
    };
  },
  component: Page,
});

const TOPICS = [
  "Učešće na manifestaciji",
  "Zakup prostora",
  "Informacije za posetioce",
  "Mediji i saradnja",
  "Ostalo",
];

const schema = z.object({
  name: z.string().trim().min(2, "Unesite ime i prezime.").max(120),
  email: z.string().trim().email("Unesite ispravnu e-mail adresu.").max(255),
  topic: z.string().min(1, "Izaberite temu."),
  message: z.string().trim().min(10, "Poruka mora imati najmanje 10 karaktera.").max(1000),
});

type Errors = Partial<Record<string, string>>;

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Pišite nam";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const blocks = translation?.blocks || [];

  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(formEl).entries()));
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Proverite označena polja u formularu.");
      return;
    }
    setErrors({});
    setSubmitting(true);
    const { error } = await submitContactInquiry(parsed.data);
    setSubmitting(false);
    if (error) {
      toast.error("Greška pri slanju poruke. Pokušajte ponovo.");
      return;
    }
    formEl.reset();
    setDone(true);
    toast.success("Poruka je poslata i zabeležena.");
  };

  const details = [
    {
      icon: Phone,
      label: "Telefon",
      value: site.phone,
      href: `tel:${site.phone.replace(/\s/g, "")}`,
    },
    { icon: Mail, label: "E-mail", value: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, label: "Adresa", value: "Save Kovačevića bb, 34000 Kragujevac", href: site.mapUrl },
    { icon: Clock, label: "Radno vreme", value: "Ponedeljak – petak, 07.30 – 15.30" },
  ];

  return (
    <>
      <PageHero
        label="Kontakt"
        title={pageTitle}
        description={pageDesc}
        image={venueExterior}
        crumbs={[{ label: "Početna", to: "/" }, { label: "Kontakt" }]}
      />

      {isVisualBlocksArray(blocks) ? (
        <BlocksRenderer blocks={blocks} />
      ) : blocks.length > 0 ? (
        <Section tone="surface" className="border-b">
          <div className="max-w-4xl mx-auto">
            <BlocksRenderer blocks={blocks} />
          </div>
        </Section>
      ) : null}

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            {done ? (
              <div className="border-l-2 border-accent bg-surface p-8">
                <h2 className="text-h3">Hvala na poruci</h2>
                <p className="measure mt-3 text-muted-foreground">
                  Odgovorićemo vam na navedenu e-mail adresu u najkraćem roku, radnim danima.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>
                  Nova poruka
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <Field id="name" label="Ime i prezime" required error={errors["name"]}>
                    {(p) => <input {...p} name="name" maxLength={120} />}
                  </Field>
                  <Field id="email" label="E-mail" required error={errors["email"]}>
                    {(p) => <input {...p} name="email" type="email" maxLength={255} />}
                  </Field>
                </div>
                <Field id="topic" label="Tema" required error={errors["topic"]}>
                  {(p) => (
                    <select {...p} name="topic" defaultValue="">
                      <option value="" disabled>
                        Izaberite temu
                      </option>
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field
                  id="message"
                  label="Poruka"
                  required
                  error={errors["message"]}
                  hint="Najviše 1000 karaktera."
                >
                  {(p) => <textarea {...p} name="message" rows={7} maxLength={1000} />}
                </Field>
                <Button type="submit" size="lg" disabled={submitting}>
                  {submitting ? "Slanje..." : "Pošaljite poruku"}
                </Button>
              </form>
            )}
          </div>

          <aside className="min-w-0 space-y-px bg-border">
            {details.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="bg-background p-6">
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-accent" aria-hidden />
                  <p className="label-caps text-muted-foreground">{label}</p>
                </div>
                {href ? (
                  <a
                    href={href}
                    {...(href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer noopener" }
                      : {})}
                    className="mt-2 block text-body-lg hover:text-accent"
                  >
                    {value}
                  </a>
                ) : (
                  <p className="mt-2 text-body-lg">{value}</p>
                )}
              </div>
            ))}

            {/* Legal / Payment Info Card */}
            <div className="bg-surface/60 p-6 border-t border-border">
              <p className="label-caps text-accent font-bold">Podaci za pravna lica i plaćanja</p>
              <div className="mt-3 space-y-2 text-xs tabular-nums">
                <div>
                  <span className="text-muted-foreground">Naziv:</span>{" "}
                  <strong className="text-foreground">{site.legalName}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">PIB:</span>{" "}
                  <strong className="text-foreground">{site.pib}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Matični broj:</span>{" "}
                  <strong className="text-foreground">{site.maticniBroj}</strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Šifra delatnosti:</span>{" "}
                  <span className="text-foreground">{site.sifraDelatnosti}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Tekući račun:</span>{" "}
                  <strong className="text-accent">{site.tekuciRacun}</strong>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="surface">
        <div className="aspect-[16/7] w-full overflow-hidden border bg-background">
          <iframe
            title="Mapa — Šumadija sajam Kragujevac"
            src="https://www.google.com/maps?q=%C5%A0umadija%20sajam%20Kragujevac&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        </div>
      </Section>
    </>
  );
}
