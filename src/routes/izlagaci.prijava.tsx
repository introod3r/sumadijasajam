import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/izlagaci/prijava")({
  head: () => ({
    meta: [
      { title: "Prijava za učešće — Šumadija sajam Kragujevac" },
      { name: "description", content: "Prijava za učešće — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Prijava za učešće — Šumadija sajam" },
      { property: "og:description", content: "Prijava za učešće — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Prijava za učešće" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
