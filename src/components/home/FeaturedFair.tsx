import { EventCard } from "@/components/event/EventCard";
import { Section, SectionHeader } from "@/components/layout/Section";
import type { FairEvent } from "@/data/types";

export function FeaturedFair({ event }: { event: FairEvent }) {
  return (
    <Section tone="surface" id="istaknuti-sajam">
      <SectionHeader
        label="Izdvojena manifestacija"
        title="Centralna manifestacija godine"
        description="Najveći sajam u kalendaru — okuplja izlagače iz zemlje i regiona."
      />
      <div className="mt-10">
        <EventCard event={event} variant="featured" />
      </div>
    </Section>
  );
}
