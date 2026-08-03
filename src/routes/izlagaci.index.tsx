import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/izlagaci/")({
  head: () => ({
    meta: [
      { title: "Izlagači — Šumadija sajam Kragujevac" },
      { name: "description", content: "Izlagači — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Izlagači — Šumadija sajam" },
      { property: "og:description", content: "Izlagači — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Izlagači" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
