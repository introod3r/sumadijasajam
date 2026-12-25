import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Container } from "./Section";
import { site } from "@/data/site";
import { useThemeSettings } from "@/lib/theme/ThemeContext";

const columns = [
  {
    title: "Događaji",
    links: [
      { label: "Predstojeći događaji", to: "/dogadjaji" as const },
      { label: "Kalendar manifestacija", to: "/dogadjaji/kalendar" as const },
      { label: "Arhiva", to: "/dogadjaji/arhiva" as const },
    ],
  },
  {
    title: "Izlagači",
    links: [
      { label: "Zašto izlagati", to: "/izlagaci" as const },
      { label: "Prijava za učešće", to: "/izlagaci/prijava" as const },
      { label: "Štandovi i oprema", to: "/izlagaci/oprema" as any },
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
      { label: "Javna dokumentacija", to: "/javna-dokumentacija" as const },
      { label: "Kontakt", to: "/kontakt" as const },
    ],
  },
];

export function Footer() {
  const { theme } = useThemeSettings();
  const footerConfig = theme.footer;
  const branding = theme.branding;

  return (
    <footer className="bg-primary text-primary-foreground">
      <Container className="py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
          <div className="min-w-0">
            <Logo invert />
            <p className="measure mt-6 text-sm leading-relaxed text-primary-foreground/70">
              {branding.siteTagline || site.tagline}. Organizacija sajamskih manifestacija, kongresnih skupova i zakup
              izlagačkog prostora u Kragujevcu.
            </p>
            <div className="mt-6 grid gap-1 text-sm text-primary-foreground/70">
              <p className="font-semibold text-primary-foreground/90">{site.legalName}</p>
              <p>{site.address}</p>
              <p className="text-xs text-primary-foreground/60">
                PIB: <span className="text-primary-foreground/80 font-mono">{site.pib}</span> | MB: <span className="text-primary-foreground/80 font-mono">{site.maticniBroj}</span>
              </p>
              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                className="hover:text-primary-foreground mt-1"
              >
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
            {footerConfig?.customCopyright || `© ${new Date().getFullYear()} ${site.legalName}`}
          </p>
          {footerConfig?.showSocials !== false && (
            <div className="flex flex-wrap gap-5">
              <a href={footerConfig?.facebookUrl || site.social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">
                Facebook
              </a>
              <a href={footerConfig?.instagramUrl || site.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">
                Instagram
              </a>
              <a href={footerConfig?.youtubeUrl || site.social.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">
                YouTube
              </a>
              {footerConfig?.linkedinUrl && (
                <a href={footerConfig.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">
                  LinkedIn
                </a>
              )}
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">
                Mapa i pristup
              </a>
            </div>
          )}
        </div>
      </Container>
    </footer>
  );
}
