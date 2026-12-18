import Link from "next/link";
import { DocsNav } from "@/components/docs/docs-nav";
import { Button } from "@/components/ui/button";

// Public: no session needed, so people and agents can read the docs.
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="min-h-dvh bg-background">
      <header data-sidebar className="sticky top-0 z-30 bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/docs" className="flex items-center gap-2 font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="size-6" />
            Study Tracker <span className="font-normal text-sidebar-muted">Docs</span>
          </Link>
          <Button asChild size="sm" variant="outline">
            <Link href="/">Open the app</Link>
          </Button>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-10 px-4 py-8 sm:px-6 md:py-10">
        <div className="hidden md:block">
          <DocsNav />
        </div>
        <main className="min-w-0 flex-1">
          <div className="md:hidden">
            <DocsNav />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
