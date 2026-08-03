import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/prostor/zakup")({
  head: () => ({
    meta: [
      { title: "Zakup prostora — Šumadija sajam Kragujevac" },
      { name: "description", content: "Zakup prostora — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Zakup prostora — Šumadija sajam" },
      { property: "og:description", content: "Zakup prostora — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Zakup prostora" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
