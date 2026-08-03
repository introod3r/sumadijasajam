import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/prostor/")({
  head: () => ({
    meta: [
      { title: "Prostor i kapaciteti — Šumadija sajam Kragujevac" },
      { name: "description", content: "Prostor i kapaciteti — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Prostor i kapaciteti — Šumadija sajam" },
      { property: "og:description", content: "Prostor i kapaciteti — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Prostor i kapaciteti" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
