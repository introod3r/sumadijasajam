import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/dogadjaji/")({
  head: () => ({
    meta: [
      { title: "Događaji — Šumadija sajam Kragujevac" },
      { name: "description", content: "Događaji — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Događaji — Šumadija sajam" },
      { property: "og:description", content: "Događaji — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Događaji" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
