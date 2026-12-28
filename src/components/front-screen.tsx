import { cn } from "@/lib/utils";

/** Pages outside the app (sign in, welcome, permissions): one sheet on the colour. */
export function FrontScreen({
  title,
  detail,
  narrow,
  children,
}: {
  title: string;
  detail?: React.ReactNode;
  narrow?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-field-accent px-4 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))]">
      <div className={cn("arrive w-full rounded-[28px] bg-field-sheet p-6 text-field-ink sm:p-8", narrow ? "max-w-[430px]" : "max-w-[820px]")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" className="mb-5 size-11" />
        <h1 className="text-[26px] leading-tight font-[550] tracking-[-0.025em]">{title}</h1>
        {detail && <p className="mt-1.5 text-muted-foreground">{detail}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}
