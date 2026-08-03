import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/o-nama")({
  head: () => ({
    meta: [
      { title: "O nama — Šumadija sajam Kragujevac" },
      { name: "description", content: "O nama — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "O nama — Šumadija sajam" },
      { property: "og:description", content: "O nama — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="O nama" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
