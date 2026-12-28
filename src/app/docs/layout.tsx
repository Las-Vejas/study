import Link from "next/link";
import { DocsNav } from "@/components/docs/docs-nav";
import { Button } from "@/components/ui/button";

// Public: no session needed, so people and agents can read the docs.
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="min-h-dvh bg-field-accent pt-[env(safe-area-inset-top)]">
      <header data-on-hero className="mx-auto flex max-w-6xl items-center justify-between px-[22px] py-5 text-field-on-accent md:py-7">
        <Link href="/docs" className="text-[clamp(26px,3vw,34px)] leading-none font-[550] tracking-[-0.03em]">
          Docs
        </Link>
        <Button asChild variant="outline">
          <Link href="/">Open the app</Link>
        </Button>
      </header>
      <div className="min-h-[calc(100dvh-90px)] rounded-t-[28px] bg-field-sheet text-field-ink">
        <div className="mx-auto flex max-w-6xl gap-12 px-[22px] py-7 md:py-10">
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
    </div>
  );
}
