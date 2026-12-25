import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  children: ReactNode;
  className?: string;
  /** Background treatment. */
  tone?: "default" | "surface" | "primary";
  /** Full-bleed sections skip the inner container. */
  bleed?: boolean;
  id?: string;
  as?: "section" | "div" | "footer" | "header";
}

const TONES: Record<NonNullable<SectionProps["tone"]>, string> = {
  default: "bg-background text-foreground",
  surface: "bg-surface text-foreground",
  primary: "bg-primary text-primary-foreground",
};

/** Owns all vertical rhythm. Pages never set their own section padding. */
export function Section({
  children,
  className,
  tone = "default",
  bleed = false,
  id,
  as: Tag = "section",
}: SectionProps) {
  return (
    <Tag id={id} className={cn(TONES[tone], "py-14 md:py-24", className)}>
      {bleed ? children : <Container>{children}</Container>}
    </Tag>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1320px] px-5 md:px-8", className)}>{children}</div>
  );
}

interface SectionHeaderProps {
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
  invert?: boolean;
}

export function SectionHeader({ label, title, description, action, invert }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b pb-6">
      <div className="min-w-0 flex-1">
        <p className={cn("label-caps", invert ? "text-gold" : "text-primary font-bold")}>{label}</p>
        <h2 className={cn("text-h2 mt-3", invert && "text-primary-foreground")}>{title}</h2>
        {description ? (
          <p
            className={cn(
              "measure text-body-lg mt-3",
              invert ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 pt-2 sm:pt-0">{action}</div> : null}
    </div>
  );
}
