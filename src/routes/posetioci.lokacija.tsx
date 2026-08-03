import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/posetioci/lokacija")({
  head: () => ({
    meta: [
      { title: "Lokacija i parking — Šumadija sajam Kragujevac" },
      { name: "description", content: "Lokacija i parking — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Lokacija i parking — Šumadija sajam" },
      { property: "og:description", content: "Lokacija i parking — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Lokacija i parking" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
