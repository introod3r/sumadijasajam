import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Wordmark set in the display face — no raster logo needed at this stage. */
export function Logo({ invert = false, className }: { invert?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Šumadija sajam — početna strana"
      className={cn("group flex min-w-0 items-center gap-3", className)}
    >
      <span
        aria-hidden
        className={cn(
          "grid h-10 w-10 shrink-0 place-items-center border font-display text-lg font-bold leading-none",
          invert
            ? "border-primary-line text-primary-foreground"
            : "border-border-strong text-primary",
        )}
      >
        Š
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-display text-[15px] font-bold uppercase tracking-[0.16em]",
            invert ? "text-primary-foreground" : "text-primary",
          )}
        >
          Šumadija
        </span>
        <span
          className={cn(
            "block font-display text-[15px] font-light uppercase tracking-[0.32em]",
            invert ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          sajam
        </span>
      </span>
    </Link>
  );
}
