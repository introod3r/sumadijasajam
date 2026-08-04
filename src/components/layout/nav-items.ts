import type { LinkProps } from "@tanstack/react-router";

type RoutePath = NonNullable<LinkProps["to"]>;

export interface NavChild {
  label: string;
  to: RoutePath;
}

export interface NavItem {
  label: string;
  to: RoutePath;
  children?: NavChild[];
}

export const mainNav: NavItem[] = [
  {
    label: "Događaji",
    to: "/dogadjaji",
    children: [
      { label: "Predstojeći događaji", to: "/dogadjaji" },
      { label: "Kalendar 2026.", to: "/dogadjaji/kalendar" },
      { label: "Arhiva", to: "/dogadjaji/arhiva" },
    ],
  },
  {
    label: "Izlagači",
    to: "/izlagaci",
    children: [
      { label: "Zašto izlagati", to: "/izlagaci" },
      { label: "Prijava za učešće", to: "/izlagaci/prijava" },
      { label: "Tehnički uslovi", to: "/izlagaci/tehnicki-uslovi" },
    ],
  },
  {
    label: "Posetioci",
    to: "/posetioci",
    children: [
      { label: "Informacije za posetioce", to: "/posetioci" },
      { label: "Lokacija i parking", to: "/posetioci/lokacija" },
      { label: "Česta pitanja", to: "/posetioci/faq" },
    ],
  },
  {
    label: "Prostor",
    to: "/prostor",
    children: [
      { label: "Hale i kapaciteti", to: "/prostor" },
      { label: "Zakup prostora", to: "/prostor/zakup" },
    ],
  },
  { label: "Vesti", to: "/vesti" },
  { label: "O nama", to: "/o-nama" },
];
