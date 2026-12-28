"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { DOCS } from "@/lib/docs-manifest";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function hrefFor(slug: string) {
  return slug === "index" ? "/docs" : `/docs/${slug}`;
}

export function DocsNav() {
  const pathname = usePathname();
  const router = useRouter();
  const current = DOCS.find((d) => hrefFor(d.slug) === pathname) ?? DOCS[0];

  return (
    <>
      {/* Phone: a select at the top */}
      <div className="mb-6 md:hidden">
        <Select value={current.slug} onValueChange={(slug) => router.push(hrefFor(slug))}>
          <SelectTrigger className="w-full" aria-label="Docs page">
            <SelectValue>{current.title}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {DOCS.map((d) => (
              <SelectItem key={d.slug} value={d.slug}>
                {d.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/* Desktop: a list on the left */}
      <nav aria-label="Docs" className="sticky top-6 hidden w-56 shrink-0 self-start md:block">
        <ul className="grid gap-0.5">
          {DOCS.map((d) => (
            <li key={d.slug}>
              <Link
                href={hrefFor(d.slug)}
                className={cn(
                  "flex h-10 items-center rounded-xl px-3 font-[550] hover:bg-muted",
                  d.slug === current.slug && "bg-muted",
                )}
              >
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-1.5 border-t border-field-line px-3 pt-4 text-muted-foreground">
          <p className="text-xs">For AI agents</p>
          <a className="block hover:text-foreground" href="/llms.txt">
            /llms.txt
          </a>
          <a className="block hover:text-foreground" href="/llms-full.txt">
            /llms-full.txt
          </a>
          <a className="block hover:text-foreground" href={`/docs/${current.slug}.md`}>
            This page as Markdown
          </a>
        </div>
      </nav>
    </>
  );
}
