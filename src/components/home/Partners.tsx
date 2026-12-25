import { Link } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";
import type { Partner } from "@/lib/api/partners";

const PLACEHOLDER_COUNT = 6;

interface PartnersProps {
  partners?: Partner[];
}

export function Partners({ partners = [] }: PartnersProps) {
  const displayPartners = partners.length > 0 
    ? partners 
    : Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => ({
        id: `placeholder-${index}`,
        name: "Logo partnera",
        tier: "Partner",
        link: null,
        logo_id: null,
        order_index: index
      } as Partner));

  return (
    <Section tone="surface" id="partneri" className="content-visibility-auto">
      <SectionHeader
        label="Partneri"
        title="Saradnja i podrška"
        description="Institucionalni, medijski i poslovni partneri Šumadija sajma."
        action={
          <Link
            to="/kontakt"
            className="inline-flex items-center border border-border-strong px-5 py-3 text-sm font-semibold transition-colors hover:bg-background"
          >
            Postanite partner
          </Link>
        }
      />

      <div className="mt-10 grid grid-cols-2 gap-px border bg-border md:grid-cols-3 lg:grid-cols-6">
        {displayPartners.map((partner) => (
          partner.link ? (
            <a 
              key={partner.id} 
              href={partner.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label={`Partner: ${partner.name}`}
              className="group flex aspect-[3/2] items-center justify-center bg-card px-6 transition-colors hover:bg-surface"
            >
              {partner.logo?.storage_path ? (
                <img 
                  src={partner.logo.storage_path} 
                  alt={partner.name} 
                  loading="lazy"
                  decoding="async"
                  width={180}
                  height={80}
                  className="max-h-16 object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all" 
                />
              ) : (
                <span className="label-caps text-center text-muted-foreground/60 group-hover:text-foreground transition-colors">{partner.name}</span>
              )}
            </a>
          ) : (
            <div
              key={partner.id}
              className="group flex aspect-[3/2] items-center justify-center bg-card px-6 transition-colors hover:bg-surface"
            >
              {partner.logo?.storage_path ? (
                <img 
                  src={partner.logo.storage_path} 
                  alt={partner.name} 
                  loading="lazy"
                  decoding="async"
                  width={180}
                  height={80}
                  className="max-h-16 object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all" 
                />
              ) : (
                <span className="label-caps text-center text-muted-foreground/60 group-hover:text-foreground transition-colors">{partner.name}</span>
              )}
            </div>
          )
        ))}
      </div>

      <p className="measure mt-6 text-sm text-muted-foreground">
        Zvanična imena partnera i njihovi logotipi biće objavljeni nakon potpisivanja ugovora.
        Kontaktirajte nas ako želite da podržite naše manifestacije.
      </p>
    </Section>
  );
}
