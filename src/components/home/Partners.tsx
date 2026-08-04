import { Link } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

const PLACEHOLDER_COUNT = 6;

export function Partners() {
  return (
    <Section tone="surface" id="partneri">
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
        {Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
          <div
            key={index}
            className="flex aspect-[3/2] items-center justify-center bg-card px-6 transition-colors hover:bg-surface"
          >
            <span className="label-caps text-center text-muted-foreground/60">
              Logo partnera
            </span>
          </div>
        ))}
      </div>

      <p className="measure mt-6 text-sm text-muted-foreground">
        Zvanična imena partnera i njihovi logotipi biće objavljeni nakon potpisivanja ugovora.
        Kontaktirajte nas ako želite da podržite naše manifestacije.
      </p>
    </Section>
  );
}
