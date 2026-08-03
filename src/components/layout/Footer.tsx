import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Container } from "./Section";
import { site } from "@/data/site";

const columns = [
  {
    title: "Događaji",
    links: [
      { label: "Predstojeći događaji", to: "/dogadjaji" as const },
      { label: "Kalendar 2026.", to: "/dogadjaji/kalendar" as const },
      { label: "Arhiva", to: "/dogadjaji/arhiva" as const },
    ],
  },
  {
    title: "Izlagači",
    links: [
      { label: "Zašto izlagati", to: "/izlagaci" as const },
      { label: "Prijava za učešće", to: "/izlagaci/prijava" as const },
      { label: "Tehnički uslovi", to: "/izlagaci/tehnicki-uslovi" as const },
    ],
  },
  {
    title: "Posetioci",
    links: [
      { label: "Informacije", to: "/posetioci" as const },
      { label: "Lokacija i parking", to: "/posetioci/lokacija" as const },
      { label: "Česta pitanja", to: "/posetioci/faq" as const },
    ],
  },
  {
    title: "Prostor i institucija",
    links: [
      { label: "Hale i kapaciteti", to: "/prostor" as const },
      { label: "Zakup prostora", to: "/prostor/zakup" as const },
      { label: "O nama", to: "/o-nama" as const },
      { label: "Kontakt", to: "/kontakt" as const },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <Container className="py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Logo invert />
            <p className="measure mt-6 text-sm leading-relaxed text-primary-foreground/70">
              {site.tagline}. Organizacija sajamskih manifestacija, kongresnih skupova i zakup
              izlagačkog prostora u Kragujevcu.
            </p>
            <div className="mt-6 grid gap-1 text-sm text-primary-foreground/70">
              <p>{site.address}</p>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-primary-foreground">
                {site.phone}
              </a>
              <a href={`mailto:${site.email}`} className="hover:text-primary-foreground">
                {site.email}
              </a>
              <p>{site.workingHours}</p>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title} className="min-w-0">
                <p className="label-caps text-gold">{column.title}</p>
                <ul className="mt-4 grid gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-primary-foreground/75 transition-colors hover:text-primary-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-primary-line pt-6 text-xs text-primary-foreground/55">
          <p>
            © {new Date().getFullYear()} {site.legalName}
          </p>
          <div className="flex flex-wrap gap-5">
            <a href={site.social.facebook} className="hover:text-primary-foreground">
              Facebook
            </a>
            <a href={site.social.instagram} className="hover:text-primary-foreground">
              Instagram
            </a>
            <a href={site.social.youtube} className="hover:text-primary-foreground">
              YouTube
            </a>
            <a href={site.mapUrl} className="hover:text-primary-foreground">
              Mapa i pristup
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
