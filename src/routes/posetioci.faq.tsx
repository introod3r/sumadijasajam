import { createFileRoute } from "@tanstack/react-router";
import { Section, SectionHeader } from "@/components/layout/Section";

export const Route = createFileRoute("/posetioci/faq")({
  head: () => ({
    meta: [
      { title: "Česta pitanja — Šumadija sajam Kragujevac" },
      { name: "description", content: "Česta pitanja — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:title", content: "Česta pitanja — Šumadija sajam" },
      { property: "og:description", content: "Česta pitanja — Šumadija sajam, sajamski i kongresni centar u Kragujevcu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <Section>
      <SectionHeader label="Šumadija sajam" title="Česta pitanja" description="Sadržaj ove stranice je u pripremi." />
    </Section>
  );
}
