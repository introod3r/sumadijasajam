import type { Faq, Partner, VenueSpace } from "./types";
import hallInterior from "@/assets/hall-interior.jpg";
import conferenceHall from "@/assets/conference-hall.jpg";
import venueExterior from "@/assets/hero-venue.jpg";

/** areaM2 / capacity are null where the official figure is not yet supplied. */
export const venueSpaces: VenueSpace[] = [
  {
    id: "hala-a",
    slug: "hala-a",
    name: "Hala A",
    type: "hala",
    areaM2: null,
    capacity: null,
    summary:
      "Glavna izlagačka hala sa velikim rasponom, namenjena manifestacijama sa najvećim brojem izlagača.",
    equipment: ["Struja 230/400 V", "Voda i odvod", "Internet", "Utovarna rampa", "Klimatizacija"],
    image: hallInterior,
  },
  {
    id: "hala-b",
    slug: "hala-b",
    name: "Hala B",
    type: "hala",
    areaM2: null,
    capacity: null,
    summary:
      "Druga izlagačka hala, pogodna za specijalizovane sajmove i kombinovano izlaganje sa otvorenim prostorom.",
    equipment: ["Struja 230/400 V", "Internet", "Direktan pristup platou", "Klimatizacija"],
    image: hallInterior,
  },
  {
    id: "kongresna-sala",
    slug: "kongresna-sala",
    name: "Kongresna sala",
    type: "konferencija",
    areaM2: null,
    capacity: null,
    summary:
      "Sala za konferencije, stručne skupove i prezentacije, sa tehničkom podrškom i mogućnošću različitih rasporeda sedenja.",
    equipment: [
      "Projekcija",
      "Ozvučenje",
      "Bežični mikrofoni",
      "Internet",
      "Prostor za registraciju",
    ],
    image: conferenceHall,
  },
  {
    id: "otvoreni-prostor",
    slug: "otvoreni-prostor",
    name: "Otvoreni izlagački prostor",
    type: "otvoreni",
    areaM2: null,
    capacity: null,
    summary:
      "Uređeni platoi za izlaganje mehanizacije, vozila i opreme velikih dimenzija, uz direktan pristup halama.",
    equipment: ["Priključci za struju", "Pristup za teška vozila", "Parking za izlagače"],
    image: venueExterior,
  },
];

export const partners: Partner[] = [
  { name: "Grad Kragujevac", category: "institucija" },
  { name: "Privredna komora Srbije", category: "institucija" },
  { name: "Regionalna privredna komora Šumadijskog okruga", category: "institucija" },
  { name: "Turistička organizacija Kragujevca", category: "institucija" },
  { name: "Univerzitet u Kragujevcu", category: "institucija" },
  { name: "Ministarstvo poljoprivrede", category: "institucija" },
];

export const faqs: Faq[] = [
  {
    audience: "posetioci",
    question: "Kada je sajamski prostor otvoren za posetioce?",
    answer:
      "Radno vreme se objavljuje uz svaku manifestaciju, na stranici tog događaja. Kancelarije Šumadija sajma rade radnim danima od 08.00 do 16.00.",
  },
  {
    audience: "posetioci",
    question: "Da li je parking obezbeđen?",
    answer:
      "Posetiocima je na raspolaganju parking u okviru sajamskog kompleksa. Kapacitet i režim naplate objavljuju se uz svaku manifestaciju.",
  },
  {
    audience: "posetioci",
    question: "Da li je prostor pristupačan osobama sa invaliditetom?",
    answer:
      "Ulazi u hale su u nivou platoa, bez stepenika. Za dodatnu pomoć u toku posete obratite se organizatoru na ulazu.",
  },
  {
    audience: "izlagaci",
    question: "Kako se prijavljujem za učešće?",
    answer:
      "Prijava se podnosi elektronski, kroz formular u odeljku za izlagače. Nakon prijave dobijate potvrdu i predlog rasporeda izlagačkog prostora.",
  },
  {
    audience: "izlagaci",
    question: "Kada je poslednji rok za prijavu?",
    answer:
      "Prijave se primaju do popune kapaciteta, a najkasnije trideset dana pre početka manifestacije.",
  },
  {
    audience: "izlagaci",
    question: "Šta je uključeno u zakup izlagačkog prostora?",
    answer:
      "Osnovni zakup obuhvata površinu prostora, priključak struje i upis u zvanični spisak izlagača. Dodatna oprema se ugovara posebno.",
  },
];
