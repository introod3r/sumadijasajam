import type { NewsArticle } from "./types";
import hallInterior from "@/assets/hall-interior.jpg";
import venueExterior from "@/assets/hero-venue.jpg";
import agriculture from "@/assets/event-agriculture.jpg";

export const news: NewsArticle[] = [
  {
    id: "kalendar-2026",
    slug: "kalendar-manifestacija-za-2026-godinu",
    title: "Objavljen kalendar manifestacija za 2026. godinu",
    excerpt:
      "Kalendar obuhvata jedanaest manifestacija, od Sajma venčanja u februaru do Sajma obrazovanja i stipendija u novembru.",
    body: [
      "Šumadija sajam objavio je kalendar sajamskih manifestacija za 2026. godinu. Kalendar obuhvata jedanaest manifestacija raspoređenih od februara do novembra.",
      "Prijave za učešće otvaraju se najkasnije šezdeset dana pre početka svake manifestacije. Detaljni uslovi izlaganja dostupni su u odeljku za izlagače.",
    ],
    category: "najave",
    publishedAt: "2026-01-20",
    image: venueExterior,
  },
  {
    id: "prijave-poljoprivreda",
    slug: "otvorene-prijave-sumadijski-sajam-poljoprivrede",
    title: "Otvorene prijave za Šumadijski sajam poljoprivrede",
    excerpt:
      "Izlagači mogu da rezervišu prostor u zatvorenim halama i na otvorenim platoima do popune kapaciteta.",
    body: [
      "Prijave za učešće na Šumadijskom sajmu poljoprivrede su otvorene. Izlagačima su na raspolaganju zatvoreni izlagački prostor i otvoreni platoi.",
      "Prijava se podnosi elektronski, uz izbor tipa i površine izlagačkog prostora.",
    ],
    category: "najave",
    publishedAt: "2026-02-10",
    image: agriculture,
    relatedEventSlug: "sumadijski-sajam-poljoprivrede-2026",
  },
  {
    id: "kongresni-kapaciteti",
    slug: "kongresni-kapaciteti-na-raspolaganju-organizatorima",
    title: "Kongresni kapaciteti na raspolaganju organizatorima skupova",
    excerpt:
      "Pored sajamskih hala, Šumadija sajam izdaje kongresnu salu i prateće prostore za poslovne skupove.",
    body: [
      "Kongresna sala i prateći prostori dostupni su za zakup tokom cele godine, izvan termina sajamskih manifestacija.",
      "Zainteresovani organizatori upit mogu da pošalju putem kontakt forme u odeljku Prostor.",
    ],
    category: "saopstenja",
    publishedAt: "2026-03-02",
    image: hallInterior,
  },
];

export function getArticleBySlug(slug: string): NewsArticle | undefined {
  return news.find((article) => article.slug === slug);
}
