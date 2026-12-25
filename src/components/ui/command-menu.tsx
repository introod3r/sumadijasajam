import * as React from "react";
import { useNavigate } from "@tanstack/react-router";
import { 
  Calendar, 
  Search, 
  Tent, 
  MapPin, 
  MessageSquare, 
  Newspaper, 
  Info, 
  Sparkles,
  Palette,
  Wand2,
  Users,
  ShieldCheck,
  Images,
  FolderOpen,
  PlusCircle,
  FileText
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { getEvents } from "@/lib/api/events";
import { getAdminNewsList } from "@/lib/api/news";
import { getPages } from "@/lib/api/pages";
import { getAdminSession } from "@/lib/auth/adminAuth";

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const navigate = useNavigate();
  const [events, setEvents] = React.useState<any[]>([]);
  const [news, setNews] = React.useState<any[]>([]);
  const [pages, setPages] = React.useState<any[]>([]);
  const [isAdmin, setIsAdmin] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (open) {
      setIsAdmin(!!getAdminSession());
      getEvents().then(setEvents).catch(() => {});
      getAdminNewsList("sr-Latn")
        .then((rows) =>
          setNews(
            rows
              .filter((r) => r.translation?.status === "PUBLISHED")
              .map((r) => ({
                id: r.id,
                slug: r.slug,
                title: r.translation?.title || "Bez naslova",
                category: r.category,
              }))
          )
        )
        .catch(() => {});
      getPages().then(setPages).catch(() => {});
    }
  }, [open]);

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      onOpenChange(false);
      command();
    },
    [onOpenChange],
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Pretraži sajmove, vesti, stranice ili CMS akcije..." />
      <CommandList className="max-h-[380px] overflow-y-auto">
        <CommandEmpty>Nema pronađenih rezultata za uneti pojam.</CommandEmpty>

        {/* 1. CMS ADMIN ACTIONS (when logged in) */}
        {isAdmin && (
          <>
            <CommandGroup heading="⚡ CMS Administracija">
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin" }))}>
                <Sparkles className="mr-2 h-4 w-4 text-accent" />
                <span>Nadzorna ploča</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/hero" }))}>
                <Images className="mr-2 h-4 w-4 text-primary" />
                <span>Hero kampanje</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/events" }))}>
                <Calendar className="mr-2 h-4 w-4 text-primary" />
                <span>Događaji i sajmovi</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/news" }))}>
                <Newspaper className="mr-2 h-4 w-4 text-primary" />
                <span>Vesti i saopštenja</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/pages" }))}>
                <FileText className="mr-2 h-4 w-4 text-primary" />
                <span>Stranice</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/exhibitors" }))}>
                <Users className="mr-2 h-4 w-4 text-primary" />
                <span>Prijave izlagača</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/inquiries" }))}>
                <FileText className="mr-2 h-4 w-4 text-primary" />
                <span>Upiti i newsletter</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/media" }))}>
                <FolderOpen className="mr-2 h-4 w-4 text-primary" />
                <span>Medijska biblioteka (S3)</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/theme" }))}>
                <Palette className="mr-2 h-4 w-4 text-accent" />
                <span>Prilagodi temu</span>
              </CommandItem>
              <CommandItem onSelect={() => runCommand(() => navigate({ to: "/admin/audit-logs" }))}>
                <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                <span>Dnevnik aktivnosti</span>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* 2. BRZE AKCIJE I NAVIGACIJA */}
        <CommandGroup heading="🚀 Glavne sekcije">
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/dogadjaji/kalendar" }))}>
            <Calendar className="mr-2 h-4 w-4 text-accent" />
            <span>Kalendar sajmova</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/izlagaci/prijava" }))}>
            <Tent className="mr-2 h-4 w-4 text-accent" />
            <span>Prijava za izlagače (Online formular)</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/usluge" }))}>
            <Sparkles className="mr-2 h-4 w-4" />
            <span>Sve usluge i tehnički kapaciteti</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/galerija" }))}>
            <Images className="mr-2 h-4 w-4" />
            <span>Fotogalerija manifestacija</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/partneri" }))}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            <span>Partneri i Sponzori</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/posetioci/lokacija" }))}>
            <MapPin className="mr-2 h-4 w-4" />
            <span>Lokacija i kontakt podaci</span>
          </CommandItem>
        </CommandGroup>

        {/* 3. DOGAĐAJI */}
        {events.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="📅 Sajmovi i Događaji">
              {events.slice(0, 8).map((evt) => {
                const title = evt.translation?.title || evt.title || evt.slug;
                return (
                  <CommandItem
                    key={evt.id}
                    onSelect={() => runCommand(() => navigate({ to: "/dogadjaji/$slug", params: { slug: evt.slug } }))}
                  >
                    <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{title}</span>
                    {evt.status === "draft" && (
                      <span className="ml-2 text-[10px] bg-muted px-1.5 py-0.5 rounded">Draft</span>
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        {/* 4. VESTI */}
        {news.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="📰 Aktuelne Vesti">
              {news.slice(0, 6).map((item) => {
                const title = item.translation?.title || item.title || item.slug;
                return (
                  <CommandItem
                    key={item.id}
                    onSelect={() => runCommand(() => navigate({ to: "/vesti/$slug", params: { slug: item.slug } }))}
                  >
                    <Newspaper className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{title}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        {/* 5. STRANICE */}
        {pages.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="📄 Stranice Sajta">
              {pages.slice(0, 6).map((page) => {
                const title = page.translation?.title || page.slug;
                return (
                  <CommandItem
                    key={page.id}
                    onSelect={() => runCommand(() => navigate({ to: "/$slug", params: { slug: page.slug } }))}
                  >
                    <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{title}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
