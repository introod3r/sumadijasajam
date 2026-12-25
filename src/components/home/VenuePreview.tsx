import { Link } from "@tanstack/react-router";
import hallImage from "@/assets/hall-interior.jpg";
import conferenceImage from "@/assets/conference-hall.jpg";
import { Section, SectionHeader } from "@/components/layout/Section";
import { venueSpaces } from "@/data/venue";

export function VenuePreview() {
  return (
    <Section tone="surface" className="content-visibility-auto">
      <SectionHeader
        label="Prostor"
        title="Sajamski i kongresni kapaciteti"
        description="Zatvorene izlagačke hale, kongresna sala i uređeni otvoreni platoi, dostupni i za zakup izvan sajamskih termina."
        action={
          <Link
            to="/prostor"
            className="inline-flex items-center border border-border-strong px-5 py-3 text-sm font-semibold transition-colors hover:bg-background"
          >
            Prostor i kapaciteti
          </Link>
        }
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <figure className="relative min-h-[320px] overflow-hidden bg-surface-2 aspect-[16/10]">
          <img
            src={hallImage}
            alt="Unutrašnjost izlagačke hale tokom manifestacije"
            loading="lazy"
            decoding="async"
            width={1600}
            height={1008}
            className="h-full w-full object-cover"
          />
        </figure>
        <figure className="relative min-h-[320px] overflow-hidden bg-surface-2 aspect-[16/10]">
          <img
            src={conferenceImage}
            alt="Kongresna sala pripremljena za stručni skup"
            loading="lazy"
            decoding="async"
            width={1600}
            height={1008}
            className="h-full w-full object-cover"
          />
        </figure>
      </div>

      <dl className="mt-px grid gap-px border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {venueSpaces.map((space) => (
          <div key={space.id} className="bg-background p-6">
            <dt className="text-h3">{space.name}</dt>
            <dd className="mt-3 text-sm leading-relaxed text-muted-foreground">{space.summary}</dd>
            <dd className="label-caps mt-5 text-muted-foreground">
              {space.areaM2 ? `${space.areaM2} m²` : "Površina — podatak u pripremi"}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
