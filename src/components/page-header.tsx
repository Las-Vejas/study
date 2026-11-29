export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 md:mb-10">
      <div className="min-w-0 space-y-2">
        <h1 className="display text-[clamp(2.25rem,1.5rem+2.9vw,4.5rem)] text-balance">{title}</h1>
        {description && <p className="max-w-[60ch] text-sm text-muted-foreground sm:text-base">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
