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
      <nav aria-label="Docs" className="sticky top-20 hidden w-56 shrink-0 self-start md:block">
        <ul className="space-y-0.5">
          {DOCS.map((d) => (
            <li key={d.slug}>
              <Link
                href={hrefFor(d.slug)}
                className={cn(
                  "block rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  d.slug === current.slug && "bg-primary/10 font-medium text-primary-text hover:bg-primary/10 hover:text-primary-text",
                )}
              >
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-1 pt-4 px-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">For AI agents</p>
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
