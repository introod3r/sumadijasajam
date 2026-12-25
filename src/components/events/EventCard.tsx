import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Tag } from "lucide-react";
import { type FairEvent } from "@/data/types";
import { CATEGORY_LABELS, dayRange, monthShort } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface EventCardProps {
  event: FairEvent;
  className?: string;
}

export function EventCard({ event, className }: EventCardProps) {
  // Extract day and month for the prominent date display
  const startDay = event.startDate.split("-")[2];
  const startMonth = monthShort(event.startDate);
  
  return (
    <article className={cn("group flex flex-col bg-card rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md", className)}>
      {/* Top Image Section */}
      <Link to="/dogadjaji/$slug" params={{ slug: event.slug }} className="block relative aspect-[16/10] overflow-hidden bg-muted">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-primary/10 flex items-center justify-center">
            <span className="text-primary/40 font-display font-medium text-lg text-center px-4">
              {event.title}
            </span>
          </div>
        )}
        
        {/* Status Badge */}
        {event.status === "u-toku" && (
          <div className="absolute top-4 left-4 z-10">
            <Badge variant="destructive" className="uppercase font-bold tracking-wider text-[10px]">
              U toku
            </Badge>
          </div>
        )}

        {/* Bottom Overlay (Date + Title) */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 flex gap-4 items-end">
          {/* Date Block */}
          <div className="bg-primary text-primary-foreground rounded-lg p-2 text-center min-w-[60px] shrink-0 border border-white/10 shadow-sm">
            <div className="text-xl font-display font-bold leading-none">{startDay}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider mt-1 opacity-90">{startMonth}</div>
          </div>
          
          {/* Title Overlay */}
          <h3 className="font-display text-white text-lg font-semibold leading-tight line-clamp-2">
            {event.title}
          </h3>
        </div>
      </Link>

      {/* Bottom Content Section */}
      <div className="flex flex-col flex-1 p-5">
        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted-foreground mb-4">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 opacity-70" />
            <span>{CATEGORY_LABELS[event.category]}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 opacity-70" />
            <span>{event.hall}</span>
          </div>
        </div>

        {/* Excerpt */}
        <p className="text-sm text-foreground/80 line-clamp-3 mb-6 flex-1">
          {event.excerpt}
        </p>

        {/* CTA */}
        <Link 
          to="/dogadjaji/$slug" 
          params={{ slug: event.slug }}
          className="inline-flex items-center justify-center gap-2 text-sm font-bold text-accent hover:text-accent/80 transition-colors uppercase tracking-wide mt-auto"
        >
          Detalji događaja
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
