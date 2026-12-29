import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section, SectionHeader } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { venueSpaces, partners } from "@/data/venue";
import { site, statistics } from "@/data/site";
import venueExterior from "@/assets/hero-venue.jpg";
import hallInterior from "@/assets/hall-interior.jpg";
import { departments } from "@/data/management";

import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

const TITLE = "O nama — Šumadija sajam Kragujevac";
const DESC =
  "Šumadija sajam je sajamski i kongresni centar centralne Srbije u Kragujevcu — organizator manifestacija, domaćin izlagačima i partner institucijama.";

export const Route = createFileRoute("/o-nama")({
  loader: async () => {
    const page = await getPageBySlug("o-nama", "sr-Latn");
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

const VALUES = [
  {
    title: "Regionalna uloga",
    text: "Sajamski kompleks u Kragujevcu je centralna tačka privrednog i kulturnog okupljanja u Šumadiji i centralnoj Srbiji.",
  },
  {
    title: "Program kroz celu godinu",
    text: "Kalendar obuhvata poljoprivredu, privredu, kulturu, obrazovanje i sport — od februara do novembra.",
  },
  {
    title: "Prostor za organizatore",
    text: "Van sajamskih termina hale i kongresna sala su na raspolaganju organizatorima skupova i prezentacija.",
  },
];

function Page() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Sajamski i kongresni centar centralne Srbije";
  const pageDesc = translation?.seo_metadata?.description || DESC;
  const customBlocks = translation?.blocks || [];
  const hasVisualBlocks = isVisualBlocksArray(customBlocks);

  // If custom blocks are defined beyond basic hero/richText, or edited with Visual Builder, render them
  const hasCustomBlocks = hasVisualBlocks || customBlocks.length > 2;

  return (
    <>
      {!hasVisualBlocks && (
        <PageHero
          label="O nama"
          title={pageTitle}
          description={pageDesc}
          image={venueExterior}
          crumbs={[{ label: "Početna", to: "/" }, { label: "O nama" }]}
        />
      )}

      {hasVisualBlocks ? (
        <BlocksRenderer blocks={customBlocks} />
      ) : hasCustomBlocks ? (
        <Section>
          <BlocksRenderer blocks={customBlocks} />
        </Section>
      ) : (
        <>
          <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div className="min-w-0">
            <p className="label-caps text-accent">Ko smo</p>
            <h2 className="text-h2 mt-3">{site.legalName}</h2>
            <div className="measure mt-6 space-y-4 text-body-lg text-muted-foreground">
              <p>
                Šumadija sajam organizuje sajamske manifestacije i kongresne događaje u Kragujevcu,
                u kompleksu koji obuhvata zatvorene izlagačke hale, kongresnu salu i otvorene
                platoe.
              </p>
              <p>
                Program okuplja izlagače iz oblasti poljoprivrede, privrede, komunalnih delatnosti,
                obrazovanja, kulture i turizma, uz saradnju sa gradom, privrednim komorama i
                obrazovnim institucijama.
              </p>
              <p>
                Pored sopstvenih manifestacija, kompleks je na raspolaganju spoljnim organizatorima
                za konferencije, prezentacije i poslovne skupove.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/dogadjaji">Program manifestacija</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/kontakt">Kontakt</Link>
              </Button>
            </div>
          </div>

          <div className="min-w-0">
            <img
              src={hallInterior}
              alt="Unutrašnjost izlagačke hale Šumadija sajma"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </Section>

      <Section tone="primary">
        <p className="label-caps text-gold">Šumadija sajam u brojkama</p>
        <dl className="mt-8 grid gap-px bg-primary-line sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((stat) => (
            <div key={stat.label} className="bg-primary p-6 md:p-8">
              <dt className="font-display text-5xl font-bold text-primary-foreground">
                {stat.value ?? "—"}
              </dt>
              <dd className="mt-3 text-sm text-primary-foreground/70">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section>
        <SectionHeader label="Pristup" title="Šta nas određuje" />
        <div className="mt-10 grid gap-px bg-border md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="bg-background p-6 md:p-8">
              <h3 className="text-h4">{v.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeader
          label="Prostor"
          title="Kompleks"
          action={
            <Button asChild variant="outline">
              <Link to="/prostor">Detaljno o prostoru</Link>
            </Button>
          }
        />
        <ul className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {venueSpaces.map((s) => (
            <li key={s.id} className="bg-surface p-6">
              <h3 className="text-h4">{s.name}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{s.summary}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Rukovodstvo i Službe */}
      <Section id="menadzment">
        <SectionHeader
          label="Struktura i tim"
          title="Rukovodstvo i Službe sajma"
          description="Direktni kontakti direkcije, marketinga, manifestacija i tehničke službe."
        />

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {departments.map((dept) => (
            <div key={dept.name} className="rounded-xl border bg-surface/40 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <h3 className="text-h3">{dept.name}</h3>
                </div>
                {dept.description && (
                  <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
                    {dept.description}
                  </p>
                )}

                <div className="space-y-4">
                  {dept.members.map((member) => (
                    <div key={member.name} className="p-3.5 rounded-lg bg-background border border-border/80 text-sm">
                      <p className="font-bold text-foreground">{member.name}</p>
                      <p className="text-xs text-accent font-medium mt-0.5">{member.role}</p>
                      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
                        {member.phone && (
                          <a href={`tel:${member.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                            Tel: {member.phone}
                          </a>
                        )}
                        {member.mobile && (
                          <a href={`tel:${member.mobile.replace(/\s/g, "")}`} className="text-accent hover:underline font-semibold">
                            Mob: {member.mobile}
                          </a>
                        )}
                        {member.email && (
                          <a href={`mailto:${member.email}`} className="hover:text-foreground">
                            {member.email}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader label="Saradnja" title="Institucije i partneri" />
        <ul className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <li key={p.name} className="bg-background p-6 text-body-lg">
              {p.name}
            </li>
          ))}
        </ul>
      </Section>
        </>
      )}
    </>
  );
}
