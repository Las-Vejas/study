"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Thumb } from "@/components/thumb";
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
      <div className="md:hidden">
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
      {/* Desktop: a list on the left, like the one in Settings. It scrolls by itself where it is taller than the window. */}
      <div className="no-scrollbar hidden self-start md:sticky md:top-5 md:block md:max-h-[calc(100cqh-40px)] md:overflow-y-auto">
        <Thumb current="[aria-current=page]" aria-label="Docs" className="grid gap-0.5 [--thumb-shadow:none] [--thumb:var(--field-sunk)]">
          {DOCS.map((d) => (
            <Link
              key={d.slug}
              href={hrefFor(d.slug)}
              transitionTypes={["day"]}
              aria-current={d.slug === current.slug ? "page" : undefined}
              className="flex h-10 items-center rounded-xl px-3 font-[550] text-field-ink hover:bg-field-sunk/60 aria-[current=page]:hover:bg-transparent"
            >
              {d.title}
            </Link>
          ))}
        </Thumb>
        <div className="mt-3 grid gap-1.5 border-t border-field-line px-3 pt-4 text-muted-foreground">
          <p className="text-[13px]">For AI agents</p>
          <a className="hover:text-foreground" href="/llms.txt">
            /llms.txt
          </a>
          <a className="hover:text-foreground" href="/llms-full.txt">
            /llms-full.txt
          </a>
          <a className="hover:text-foreground" href={`/docs/${current.slug}.md`}>
            This page as Markdown
          </a>
        </div>
      </div>
    </>
  );
}
