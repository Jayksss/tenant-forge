import { cn } from "@/lib/utils";

type Props = React.HTMLAttributes<HTMLElement> & {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  variant?: "default" | "muted" | "dashed";
};

export function SectionCard({
  title,
  description,
  actions,
  variant = "default",
  className,
  children,
  ...props
}: Props) {
  return (
    <section
      className={cn(
        "rounded-xl border p-6",
        variant === "default" && "border-border bg-card shadow-sm",
        variant === "muted" && "border-border bg-card-muted/60",
        variant === "dashed" &&
          "border-dashed border-border bg-card-muted/30",
        className,
      )}
      {...props}
    >
      {(title || description || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            {title ? (
              <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}
