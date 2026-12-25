import type { LinkProps } from "@tanstack/react-router";
import hallInterior from "@/assets/hall-interior.jpg";
import heroVenue from "@/assets/hero-venue.jpg";
import conferenceHall from "@/assets/conference-hall.jpg";
import eventAgriculture from "@/assets/event-agriculture.jpg";

type RoutePath = NonNullable<LinkProps["to"]>;

export interface NavChild {
  label: string;
  to: RoutePath;
  icon?: string;
  description?: string;
}

export interface FeaturedEvent {
  title: string;
  date: string;
  badge?: string;
  to: RoutePath;
}

export interface NavGroup {
  label: string;
  children: NavChild[];
}

export interface NavItem {
  label: string;
  to: RoutePath;
  children?: NavChild[];
  groups?: NavGroup[];
  description?: string;
  image?: string;
  featured?: FeaturedEvent[];
  megamenuTopBanner?: {
    title: string;
    description: string;
    image: string;
    button: { label: string; to: RoutePath };
  };
}

export const mainNav: NavItem[] = [
  {
    label: "Događaji",
    to: "/dogadjaji",
    description: "Brzi pristup najvažnijim događajima, kalendaru i manifestacijama.",
    image: hallInterior,
    children: [
      { label: "Predstojeći događaji", to: "/dogadjaji", description: "Svi aktivni sajmovi" },
      { label: "Kalendar manifestacija", to: "/dogadjaji/kalendar", description: "Mesečni pregled" },
      { label: "Arhiva", to: "/dogadjaji/arhiva", description: "Prošli događaji" },
    ],
    featured: [],
  },

  {
    label: "Izlagači",
    to: "/izlagaci",
    megamenuTopBanner: {
      title: "IZLAGAČI",
      description: "Kompletan vodič i logistička podrška za vaš uspešan nastup i predstavljanje na Šumadija sajmu.",
      image: eventAgriculture,
      button: { label: "Otvori centar informacija za izlagače", to: "/izlagaci" }
    },
    groups: [
      {
        label: "Priprema nastupa",
        children: [
          { label: "Prijava i uslovi učešća", to: "/izlagaci/prijava" },
          { label: "Preuzmite PDF obrasce", to: "/izlagaci" },
          { label: "Usluge marketinga", to: "/izlagaci/reklame" },
          { label: "Najava događaja", to: "/dogadjaji" },
          { label: "Ocenjivanje kvaliteta", to: "/izlagaci/ocenjivanje" },
        ]
      },
      {
        label: "Štandovi i oprema",
        children: [
          { label: "Štandovi i oprema", to: "/izlagaci/oprema" },
          { label: "Uređenje prostora", to: "/izlagaci/uredjenje" },
          { label: "Struja, voda, internet", to: "/izlagaci/prikljucci" },
          { label: "Audio/Video podrška", to: "/izlagaci/av-oprema" },
          { label: "Bezbednost i osiguranje", to: "/izlagaci/bezbednost" },
        ]
      },
      {
        label: "Logistika & Ostalo",
        children: [
          { label: "Zastupnici i špediteri", to: "/izlagaci/logistika" },
          { label: "Parking i skladištenje", to: "/izlagaci/parking" },
          { label: "Kontakt informacije", to: "/kontakt" },
        ]
      }
    ],
  },
  {
    label: "Posetioci",
    to: "/posetioci",
    description: "Informacije, ulaznice i korisni saveti za vašu posetu sajamskim manifestacijama.",
    image: heroVenue,
    children: [
      {
        label: "Informacije za posetioce",
        to: "/posetioci",
        description: "Radno vreme i ulaznice",
      },
      { label: "Lokacija i parking", to: "/posetioci/lokacija", description: "Mapa i uputstva" },
      { label: "Česta pitanja", to: "/posetioci/faq", description: "Odgovori na pitanja" },
    ],
  },
  {
    label: "Prostor",
    to: "/prostor",
    description: "Detalji o našim halama, kongresnim salama i mogućnostima zakupa.",
    image: conferenceHall,
    children: [
      { label: "Hale i kapaciteti", to: "/prostor", description: "Specifikacije prostora" },
      { label: "Zakup prostora", to: "/prostor/zakup", description: "Uputstva za zakupce" },
    ],
  },
  { label: "Vesti", to: "/vesti" },
  {
    label: "O nama",
    to: "/o-nama",
    description: "Upoznajte profil preduzeća, menadžment i zvaničnu javnu dokumentaciju.",
    image: heroVenue,
    children: [
      { label: "O Šumadija sajmu", to: "/o-nama", description: "Istorijat, delatnost i misija" },
      { label: "Rukovodstvo i službe", to: "/o-nama", description: "Imenik direkcije i sektora sajma" },
      { label: "Javna dokumentacija", to: "/javna-dokumentacija", description: "Javne nabavke, pozivi i zvanična akta" },
      { label: "Kontakt i lokacija", to: "/kontakt", description: "Sedište, mapa i direktni telefoni" },
    ],
  },
];
