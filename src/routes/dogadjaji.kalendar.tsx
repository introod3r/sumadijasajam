import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/dogadjaji/kalendar")({
  head: () => ({
    meta: [
      { title: "Kalendar 2026. — Šumadija sajam Kragujevac" },
      { name: "description", content: "Kalendar 2026. — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Kalendar 2026. — Šumadija sajam" },
      { property: "og:description", content: "Kalendar 2026. — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Kalendar 2026." description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
