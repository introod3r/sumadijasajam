import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/dogadjaji/$slug")({
  head: () => ({
    meta: [
      { title: "Manifestacija — Šumadija sajam Kragujevac" },
      { name: "description", content: "Manifestacija — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Manifestacija — Šumadija sajam" },
      { property: "og:description", content: "Manifestacija — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Manifestacija" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
