import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { mainNav } from "./nav-items";
import { Container } from "./Section";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-primary text-primary-foreground">
      {/* Utility strip */}
      <div className="hidden border-b border-primary-line md:block">
        <Container className="flex h-10 items-center justify-between text-[13px] text-primary-foreground/70">
          <div className="flex min-w-0 items-center gap-6">
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-primary-foreground">
              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{site.phone}</span>
            </a>
            <a href={`mailto:${site.email}`} className="truncate hover:text-primary-foreground">
              {site.email}
            </a>
          </div>
          <div className="flex shrink-0 items-center gap-6">
            <Link to="/pretraga" className="flex items-center gap-2 hover:text-primary-foreground">
              <Search className="h-3.5 w-3.5" aria-hidden />
              Pretraga
            </Link>
            <span className="label-caps text-primary-foreground/50">SR</span>
          </div>
        </Container>
      </div>

      <Container
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 transition-[height] duration-200",
          scrolled ? "h-16" : "h-20",
        )}
      >
        <Logo invert />

        <nav aria-label="Glavna navigacija" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <div key={item.label} className="group relative">
              <Link
                to={item.to}
                className="relative block px-3 py-2 text-sm font-medium text-primary-foreground/85 transition-colors hover:text-primary-foreground"
                activeProps={{ className: "text-primary-foreground" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {item.label}
                <span className="absolute inset-x-3 -bottom-0.5 h-px scale-x-0 bg-accent transition-transform duration-200 group-hover:scale-x-100" />
              </Link>
              {item.children ? (
                <div className="invisible absolute left-0 top-full z-50 w-64 translate-y-1 border border-border bg-popover p-2 opacity-0 shadow-overlay transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  {item.children.map((child) => (
                    <Link
                      key={child.label}
                      to={child.to}
                      className="block px-3 py-2.5 text-sm text-popover-foreground transition-colors hover:bg-surface hover:text-primary"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/izlagaci/prijava"
            className="hidden bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 md:inline-flex"
          >
            Postanite izlagač
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Otvori meni"
            className="grid h-11 w-11 place-items-center border border-primary-line lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </Container>

      {open ? <MobilePanel onClose={() => setOpen(false)} /> : null}
    </header>
  );
}

function MobilePanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-primary text-primary-foreground lg:hidden">
      <div className="flex h-20 shrink-0 items-center justify-between px-5">
        <Logo invert />
        <button
          type="button"
          onClick={onClose}
          aria-label="Zatvori meni"
          className="grid h-11 w-11 place-items-center border border-primary-line"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-8">
        <div className="grid gap-3 border-y border-primary-line py-5">
          <Link
            to="/dogadjaji"
            onClick={onClose}
            className="flex items-center justify-between bg-primary-soft px-4 py-4 text-base font-semibold"
          >
            Događaji
          </Link>
          <Link
            to="/izlagaci/prijava"
            onClick={onClose}
            className="flex items-center justify-between bg-accent px-4 py-4 text-base font-semibold text-accent-foreground"
          >
            Postanite izlagač
          </Link>
          <Link
            to="/kontakt"
            onClick={onClose}
            className="flex items-center justify-between border border-primary-line px-4 py-4 text-base font-semibold"
          >
            Kontakt
          </Link>
        </div>

        <nav aria-label="Mobilna navigacija" className="mt-6 grid">
          {mainNav.map((item) => (
            <div key={item.label} className="border-b border-primary-line py-4">
              <Link
                to={item.to}
                onClick={onClose}
                className="font-display text-xl font-semibold tracking-tight"
              >
                {item.label}
              </Link>
              {item.children ? (
                <div className="mt-3 grid gap-2">
                  {item.children.map((child) => (
                    <Link
                      key={child.label}
                      to={child.to}
                      onClick={onClose}
                      className="text-sm text-primary-foreground/70"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="mt-8 grid gap-1 text-sm text-primary-foreground/70">
          <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <p>{site.address}</p>
        </div>
      </div>
    </div>
  );
}
