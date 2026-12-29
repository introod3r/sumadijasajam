import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { Building2, Presentation, Truck, Megaphone, Wrench, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPageBySlug } from "@/lib/api/pages";
import { BlocksRenderer } from "@/components/public/BlocksRenderer";
import { isVisualBlocksArray } from "@/lib/cms/visualBlocks";

export const Route = createFileRoute("/usluge")({
  loader: async () => {
    const page = await getPageBySlug("usluge", "sr-Latn");
    return { page };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.page?.translation?.title || "Tehničke i sajamske usluge — Šumadija sajam";
    const desc = loaderData?.page?.translation?.seo_metadata?.description || "Kompletan spektar usluga za besprekornu organizaciju i realizaciju vaših manifestacija.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: ServicesPage,
});

const SERVICES = [
  {
    icon: Building2,
    title: "Zakup Izlagačkog Prostora",
    description: "Nudimo preko 3.000 m² zatvorenog i 10.000 m² otvorenog izlagačkog prostora pogodnog za manifestacije svih vrsta.",
    link: "/prostor/zakup"
  },
  {
    icon: Presentation,
    title: "Organizacija Sajmova",
    description: "Kompletna logistička, tehnička i marketinška podrška pri organizaciji vaših sajmova i izložbi.",
    link: "/kontakt"
  },
  {
    icon: Wrench,
    title: "Projektovanje i Izgradnja Štandova",
    description: "Od idejnog rešenja do realizacije. Naš tim stručnjaka kreira štandove prilagođene vašim specifičnim potrebama.",
    link: "/izlagaci/oprema"
  },
  {
    icon: Megaphone,
    title: "Marketing i Promocija",
    description: "Brendiranje sajamskog prostora, reklamni panoi, oglašavanje na LED ekranima i PR podrška tokom događaja.",
    link: "/izlagaci/reklame"
  },
  {
    icon: Truck,
    title: "Špedicija i Logistika",
    description: "Olakšan transport, istovar i utovar eksponata uz obezbeđen parking za laka i teška teretna vozila.",
    link: "/izlagaci/logistika"
  },
  {
    icon: ShieldCheck,
    title: "Bezbednost i Obezbeđenje",
    description: "24/7 fizičko-tehničko obezbeđenje manifestacija sa modernim sistemima video nadzora.",
    link: "/izlagaci/bezbednost"
  }
];

function ServicesPage() {
  const { page } = Route.useLoaderData();
  const translation = page?.translation;
  const pageTitle = translation?.title || "Usluge Šumadija Sajma";
  const pageDesc = translation?.seo_metadata?.description || "Kompletan spektar usluga za besprekornu organizaciju i realizaciju vaših manifestacija.";
  const blocks = translation?.blocks || [];

  return (
    <>
      <PageHero
        label="Šta nudimo"
        title={pageTitle}
        description={pageDesc}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Usluge" },
        ]}
      />

      {isVisualBlocksArray(blocks) ? (
        <BlocksRenderer blocks={blocks} />
      ) : blocks.length > 2 ? (
        <Section tone="surface" className="border-b">
          <div className="max-w-5xl mx-auto">
            <BlocksRenderer blocks={blocks} />
          </div>
        </Section>
      ) : null}

      <Section className="bg-background">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="flex flex-col p-8 rounded-2xl bg-surface border hover:border-accent hover:shadow-lg transition-all group">
                <div className="h-14 w-14 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="text-h4 mb-3">{service.title}</h2>
                <p className="text-muted-foreground mb-8 flex-1 leading-relaxed">
                  {service.description}
                </p>
                <Button asChild variant="outline" className="w-full mt-auto group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <Link to={service.link}>Saznajte više</Link>
                </Button>
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
}
