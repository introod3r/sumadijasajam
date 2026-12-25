export const site = {
  name: "Šumadija sajam",
  legalName: "Šumadija sajam d.o.o. Kragujevac",
  tagline: "Sajamski i kongresni centar centralne Srbije",
  city: "Kragujevac",
  address: "Save Kovačevića bb, 34000 Kragujevac, Srbija",
  phone: "+381 34 503 500",
  fax: "+381 34 503 500",
  email: "info@sumadijasajam.rs",
  workingHours: "Ponedeljak – petak, 08.00 – 16.00",
  pib: "103822112",
  maticniBroj: "20026316",
  sifraDelatnosti: "8230 - Organizovanje sastanaka i sajmova",
  tekuciRacun: "160-143000-88 (Banca Intesa)",
  mapUrl: "https://maps.google.com/?q=Šumadija+sajam+Kragujevac",
  social: {
    facebook: "https://www.facebook.com/sumadijasajam",
    instagram: "https://www.instagram.com/sumadijasajam",
    youtube: "https://www.youtube.com/@sumadijasajam",
  },
} as const;

/**
 * Statistics band. `value: null` renders a marked placeholder — official
 * figures are supplied by the organiser before launch.
 */
export const statistics = [
  { value: "12", label: "manifestacija u 2027." },
  { value: "50+", label: "godina sajamske tradicije", pending: true },
  { value: null, label: "m² zatvorenog izlagačkog prostora" },
  { value: null, label: "posetilaca godišnje" },
] as const;
