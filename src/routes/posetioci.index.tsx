import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/posetioci/")({
  head: () => ({
    meta: [
      { title: "Informacije za posetioce — Šumadija sajam Kragujevac" },
      { name: "description", content: "Informacije za posetioce — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Informacije za posetioce — Šumadija sajam" },
      { property: "og:description", content: "Informacije za posetioce — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Informacije za posetioce" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
