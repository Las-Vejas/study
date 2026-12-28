import Link from "next/link";
import { Thumb } from "@/components/thumb";
import { cn } from "@/lib/utils";

export interface FilterLink {
  key: string;
  href: string;
  label: string;
  active: boolean;
}

/** URL-driven filters: one link per option, the active one marked with aria-current and raised. */
export function FilterLinks({ items, label, className }: { items: FilterLink[]; label: string; className?: string }) {
  return (
    <Thumb current="[aria-current]" aria-label={label} className={cn("no-scrollbar flex w-fit max-w-full overflow-x-auto rounded-xl bg-muted p-1", className)}>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          scroll={false}
          transitionTypes={["day"]}
          aria-current={item.active ? "page" : undefined}
          className="flex h-9 flex-none items-center rounded-md px-3.5 text-sm font-[550] whitespace-nowrap text-muted-foreground transition-colors duration-200 hover:text-foreground aria-[current=page]:text-foreground"
        >
          {item.label}
        </Link>
      ))}
    </Thumb>
  );
}
