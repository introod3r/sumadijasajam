import { Link, useRouterState } from "@tanstack/react-router";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import { FileText, Cuboid, PaintBucket, Zap, Video, ShieldAlert, CarFront, Truck, Target, Award, CalendarClock, Phone, Menu, ChevronDown, Sparkles } from "lucide-react";
import hallInterior from "@/assets/hall-interior.jpg";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";

export const EXHIBITOR_LINKS = [
  { label: "Prijava i uslovi", to: "/izlagaci/prijava", icon: FileText },
  { label: "Štandovi i oprema", to: "/izlagaci/oprema", icon: Cuboid },
  { label: "Uređenje prostora", to: "/izlagaci/uredjenje", icon: PaintBucket },
  { label: "Struja, voda, internet", to: "/izlagaci/prikljucci", icon: Zap },
  { label: "Audio/Video podrška", to: "/izlagaci/av-oprema", icon: Video },
  { label: "Bezbednost i osiguranje", to: "/izlagaci/bezbednost", icon: ShieldAlert },
  { label: "Parking za izlagače", to: "/izlagaci/parking", icon: CarFront },
  { label: "Zastupnici i špediteri", to: "/izlagaci/logistika", icon: Truck },
  { label: "Brendiranje i reklame", to: "/izlagaci/reklame", icon: Target },
  { label: "Ocenjivanje kvaliteta", to: "/izlagaci/ocenjivanje", icon: Award },
  { label: "Dostava promo materijala", to: "/izlagaci/promo-materijali", icon: Sparkles },
  { label: "Najave događaja", to: "/dogadjaji", icon: CalendarClock },
  { label: "Kontakt", to: "/kontakt", icon: Phone },
];

export function ExhibitorLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const router = useRouterState();
  const pathname = router.location.pathname;

  return (
    <>
      <PageHero
        label="Informacije za izlagače"
        title={title}
        description={description}
        image={hallInterior}
        crumbs={[
          { label: "Početna", to: "/" },
          { label: "Izlagači", to: "/izlagaci" },
          { label: title },
        ]}
      />
      <Section className="bg-background !pt-10">
        <div className="flex flex-col lg:flex-row gap-10 items-start relative">
          
          {/* Mobile Navigation Drawer (Sticky) */}
          <div className="w-full lg:hidden sticky top-[72px] z-30 bg-background/95 backdrop-blur-md py-2 shadow-xs border-b">
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="outline" className="w-full justify-between shadow-sm h-12 bg-card rounded-xl">
                  <span className="flex items-center gap-2 truncate">
                    <Menu className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      Sadržaj: {EXHIBITOR_LINKS.find(l => pathname === l.to || pathname.startsWith(l.to) && l.to !== "/izlagaci")?.label || "Izaberi sekciju..."}
                    </span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground opacity-50" />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="max-h-[85vh]">
                <DrawerHeader className="border-b pb-4">
                  <DrawerTitle className="text-left font-display">Informacije za izlagače</DrawerTitle>
                </DrawerHeader>
                <div className="overflow-y-auto p-4">
                  <nav className="flex flex-col gap-2 pb-8">
                    {EXHIBITOR_LINKS.map((link) => {
                      const isActive = pathname === link.to || (pathname.startsWith(link.to) && link.to !== "/izlagaci");
                      const Icon = link.icon;
                      
                      return (
                        <DrawerClose asChild key={link.to}>
                          <Link
                            to={link.to}
                            className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                              isActive 
                                ? "bg-accent/15 text-accent font-bold shadow-sm border border-accent/20" 
                                : "text-foreground/70 hover:bg-surface hover:text-foreground border border-transparent"
                            }`}
                          >
                            <Icon className={`w-5 h-5 shrink-0 ${isActive ? "opacity-100" : "opacity-50"}`} />
                            {link.label}
                          </Link>
                        </DrawerClose>
                      )
                    })}
                  </nav>
                </div>
              </DrawerContent>
            </Drawer>
          </div>

          {/* Sidebar Navigation (Desktop) */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-1 sticky top-28">
            <h3 className="font-display text-lg font-bold mb-4 px-3 uppercase tracking-wide text-muted-foreground">Sadržaj</h3>
            <nav className="flex flex-col gap-1">
              {EXHIBITOR_LINKS.map((link) => {
                const isActive = pathname === link.to || (pathname.startsWith(link.to) && link.to !== "/izlagaci");
                const Icon = link.icon;
                
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive 
                        ? "bg-accent/10 text-accent font-bold" 
                        : "text-muted-foreground hover:bg-surface hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {link.label}
                  </Link>
                )
              })}
            </nav>
            
            <div className="mt-8 rounded-xl bg-surface p-5 border border-border">
              <h4 className="font-bold mb-2">Imate dodatnih pitanja?</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Naša služba za izlagače vam stoji na raspolaganju.
              </p>
              <a href="mailto:info@sumadijasajam.rs" className="text-sm font-bold text-accent hover:underline">
                info@sumadijasajam.rs
              </a>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 max-w-none">
            {children}
          </main>
        </div>
      </Section>
    </>
  );
}
