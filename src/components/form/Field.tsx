import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const CONTROL =
  "w-full border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  required?: boolean;
  className?: string;
  children: (props: { id: string; className: string; "aria-invalid": boolean }) => ReactNode;
}

export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="label-caps block text-foreground">
        {label}
        {required ? <span className="text-accent"> *</span> : null}
      </label>
      <div className="mt-2">
        {children({
          id,
          className: cn(CONTROL, error && "border-destructive"),
          "aria-invalid": Boolean(error),
        })}
      </div>
      {error ? (
        <p className="mt-2 text-xs font-medium text-destructive">{error}</p>
      ) : hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function FormCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("border bg-background p-6 md:p-10", className)}>{children}</div>;
}

export { CONTROL as controlClass };
