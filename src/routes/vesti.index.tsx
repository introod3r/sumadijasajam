import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/vesti/")({
  head: () => ({
    meta: [
      { title: "Vesti — Šumadija sajam Kragujevac" },
      { name: "description", content: "Vesti — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Vesti — Šumadija sajam" },
      { property: "og:description", content: "Vesti — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Vesti" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
