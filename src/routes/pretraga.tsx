import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/pretraga")({
  head: () => ({
    meta: [
      { title: "Pretraga — Šumadija sajam Kragujevac" },
      {
        name: "description",
        content: "Pretraga — Šumadija sajam, sajamski i kongresni centar u Kragujevcu.",
      },
      { property: "og:title", content: "Pretraga — Šumadija sajam" },
      {
        property: "og:description",
        content: "Pretraga — Šumadija sajam, sajamski i kongresni centar u Kragujevcu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader
        label="Šumadija sajam"
        title="Pretraga"
        description="Sadržaj ove stranice je u pripremi."
      />
    </Section>
  );
}
