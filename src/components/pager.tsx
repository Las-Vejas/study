import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** "101–200 of 2,000" with links to the pages either side. Nothing when it all fits on one page. */
export function Pager({ page, pages, from, to, total, href }: { page: number; pages: number; from: number; to: number; total: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  const n = (v: number) => v.toLocaleString("en-GB");
  return (
    <nav aria-label="Page navigation" className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-muted-foreground">
        {n(from)}–{n(to)} of {n(total)}
      </p>
      <div className="flex gap-2">
        {page > 1 && (
          <Button asChild variant="outline">
            <Link href={href(page - 1)} rel="prev">
              <ChevronLeftIcon /> Previous
            </Link>
          </Button>
        )}
        {page < pages && (
          <Button asChild variant="outline">
            <Link href={href(page + 1)} rel="next">
              Next <ChevronRightIcon />
            </Link>
          </Button>
        )}
      </div>
    </nav>
  );
}
