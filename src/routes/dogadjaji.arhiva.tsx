import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/dogadjaji/arhiva")({
  head: () => ({
    meta: [
      { title: "Arhiva manifestacija — Šumadija sajam Kragujevac" },
      { name: "description", content: "Arhiva manifestacija — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Arhiva manifestacija — Šumadija sajam" },
      { property: "og:description", content: "Arhiva manifestacija — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Arhiva manifestacija" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
