import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/izlagaci/tehnicki-uslovi")({
  head: () => ({
    meta: [
      { title: "Tehnički uslovi — Šumadija sajam Kragujevac" },
      { name: "description", content: "Tehnički uslovi — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Tehnički uslovi — Šumadija sajam" },
      { property: "og:description", content: "Tehnički uslovi — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Tehnički uslovi" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
