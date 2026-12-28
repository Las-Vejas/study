import { cn } from "@/lib/utils";

/** A part of a page: a heading, a short note and an optional button, then the content. No box around it. */
export function Section({
  title,
  note,
  action,
  className,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-snug">{title}</h2>
          {note && <p className="mt-0.5 max-w-[620px] text-xs text-muted-foreground">{note}</p>}
        </div>
        {action && <div className="-my-1 flex-none">{action}</div>}
      </div>
      {children}
    </section>
  );
}

/** A number with what it is above it and a line about it below. */
export function Stat({ label, note, className, children }: { label: React.ReactNode; note?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("figures text-[26px] leading-tight wrap-anywhere", className)}>{children}</p>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}
