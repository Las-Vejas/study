import Link from "next/link";
import { cn } from "@/lib/utils";

export interface FilterLink {
  key: string;
  href: string;
  label: string;
  active: boolean;
}

/**
 * URL-driven filters: one link per option, the active one marked with aria-current.
 * "segmented" switches between views; "chips" narrows a list.
 */
export function FilterLinks({
  items,
  label,
  variant = "chips",
  className,
}: {
  items: FilterLink[];
  label: string;
  variant?: "chips" | "segmented";
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        // Segmented: a 2-up grid on phones (four views never fit one row), one pill row from sm.
        variant === "segmented"
          ? "grid w-full grid-cols-2 gap-1 rounded-3xl bg-muted p-1 text-center text-sm sm:inline-flex sm:w-auto sm:gap-0 sm:rounded-full"
          : "flex flex-wrap gap-1 text-xs pointer-coarse:text-sm",
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2",
            variant === "segmented"
              ? "px-3 py-1.5 whitespace-nowrap pointer-coarse:py-2.5 aria-[current=page]:bg-card aria-[current=page]:text-foreground"
              : "bg-muted px-2.5 py-1 pointer-coarse:px-3.5 pointer-coarse:py-2.5 aria-[current=page]:bg-foreground aria-[current=page]:text-background",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
