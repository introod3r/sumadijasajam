import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/layout/Section";
import type { FairEvent } from "@/data/types";
import { CATEGORY_LABELS, longDate } from "@/lib/format";
import { Monitor, Smartphone, Tablet, Calendar, MapPin, Building2, Clock, CheckCircle2 } from "lucide-react";

interface EventLivePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: Partial<FairEvent>;
}

type DeviceMode = "desktop" | "tablet" | "mobile";

export function EventLivePreviewModal({
  open,
  onOpenChange,
  event,
}: EventLivePreviewModalProps) {
  const [device, setDevice] = useState<DeviceMode>("desktop");

  const title = event.title || "Naziv Događaja";
  const excerpt = event.excerpt || "Kratak opis događaja...";
  const description = event.description || [];
  const program = event.program || [];
  const image = event.image;
  const category = event.category ? CATEGORY_LABELS[event.category] : "Manifestacija";
  const startDate = event.startDate ? longDate(event.startDate) : "Uskoro";
  const endDate = event.endDate && event.endDate !== event.startDate ? longDate(event.endDate) : null;
  const dateStr = endDate ? `${startDate} — ${endDate}` : startDate;

  const widthClass =
    device === "mobile"
      ? "max-w-[400px]"
      : device === "tablet"
      ? "max-w-[768px]"
      : "max-w-[1200px]";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] h-[92vh] flex flex-col p-0 gap-0 overflow-hidden bg-background">
        {/* Header bar */}
        <DialogHeader className="px-6 py-3 border-b bg-muted/30 flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-base font-medium flex items-center gap-2">
            <span>Pretprikaz javne stranice (Live Preview)</span>
            <Badge variant="outline" className="text-xs">
              Simulacija
            </Badge>
          </DialogTitle>

          {/* Device viewport switcher */}
          <div className="flex items-center gap-1 bg-muted p-1 rounded-lg border">
            <Button
              variant={device === "desktop" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("desktop")}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </Button>
            <Button
              variant={device === "tablet" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("tablet")}
            >
              <Tablet className="h-3.5 w-3.5" />
              Tablet
            </Button>
            <Button
              variant={device === "mobile" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setDevice("mobile")}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobilni
            </Button>
          </div>
        </DialogHeader>

        {/* Viewport frame container */}
        <div className="flex-1 bg-muted/40 overflow-y-auto p-4 flex justify-center items-start transition-all">
          <div
            className={`w-full bg-background border rounded-xl shadow-xl overflow-hidden my-auto transition-all ${widthClass}`}
          >
            {/* Page Hero */}
            <PageHero
              label={category}
              title={title}
              description={excerpt}
              {...(image ? { image } : {})}
              crumbs={[
                { label: "Početna", to: "/" },
                { label: "Događaji", to: "/dogadjaji" },
                { label: title },
              ]}
            />

            {/* Quick Meta Stats band */}
            <div className="border-b bg-card py-4 px-6">
              <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-6 flex-wrap">
                  <div className="flex items-center gap-2 text-foreground font-medium">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>{dateStr}</span>
                  </div>
                  {event.hall && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4 text-primary" />
                      <span>{event.hall}</span>
                    </div>
                  )}
                  {event.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{event.location}</span>
                    </div>
                  )}
                </div>

                {event.organizer && (
                  <Badge variant="secondary" className="text-xs">
                    Organizator: {event.organizer}
                  </Badge>
                )}
              </div>
            </div>

            {/* Main Content */}
            <Section className="py-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left col: Content blocks */}
                <div className="lg:col-span-2 space-y-6">
                  <h2 className="text-2xl font-display font-semibold">O manifestaciji</h2>
                  <div className="space-y-4 text-muted-foreground leading-relaxed">
                    {description.length > 0 ? (
                      description.map((block, idx) => (
                        <p key={idx} className="text-base text-foreground/90">
                          {block}
                        </p>
                      ))
                    ) : (
                      <p className="italic text-muted-foreground">
                        Nema unetog glavnog teksta manifestacije.
                      </p>
                    )}
                  </div>

                  {/* Program Satnica */}
                  {program.length > 0 && (
                    <div className="pt-8 border-t space-y-6">
                      <h3 className="text-xl font-display font-semibold flex items-center gap-2">
                        <Clock className="h-5 w-5 text-primary" />
                        Program i Satnica
                      </h3>

                      <div className="space-y-3">
                        {program.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border bg-card gap-2"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs font-mono">
                                  {item.day || "Dan"} — {item.time || "Vreme"}
                                </Badge>
                                <span className="font-semibold text-foreground">
                                  {item.title}
                                </span>
                              </div>
                              {item.description && (
                                <p className="text-xs text-muted-foreground pl-1">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right sidebar */}
                <div className="space-y-6">
                  <div className="p-6 rounded-xl border bg-card space-y-4">
                    <h3 className="font-semibold text-base">Informacije za posetioce</h3>
                    <ul className="space-y-3 text-xs text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>Besplatan ulaz i parking u okviru sajmišta</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>Klimatizovane i tehnički opremljene hale</span>
                      </li>
                    </ul>
                    <Button className="w-full mt-2">Prijavi se kao izlagač</Button>
                  </div>
                </div>
              </div>
            </Section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
