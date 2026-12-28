import Link from "next/link";
import { notFound } from "next/navigation";
import { HeroText, Sheet, SheetHero, SheetScroller } from "@las-vejas/field/sheet";
import { Screen } from "@/components/screen";
import { Button } from "@/components/ui/button";
import { DOCS } from "@/lib/docs-manifest";
import { getCurrentUser } from "@/server/auth";
import { readDoc } from "@/server/docs";
import { DocsNav } from "./docs-nav";
import { Markdown } from "./markdown";

/** One docs page: its name on the colour, and the list of pages beside the text (above it on phones). */
export async function DocScreen({ slug }: { slug: string }) {
  const [user, doc] = await Promise.all([getCurrentUser(), readDoc(slug)]);
  if (!doc) notFound();
  const i = DOCS.findIndex((d) => d.slug === slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];
  const title = slug === "index" ? "Docs" : doc.title;
  const content = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7 md:grid-cols-[224px_minmax(0,1fr)] md:gap-12">
      <DocsNav />
      <article className="max-w-[760px] min-w-0">
        {/* The title is on the colour already. */}
        <Markdown>{doc.markdown.replace(/^# .*\n+/, "")}</Markdown>
        <nav aria-label="Previous and next page" className="mt-12 flex justify-between gap-4 text-sm">
          {prev ? (
            <Link href={prev.slug === "index" ? "/docs" : `/docs/${prev.slug}`} className="text-muted-foreground hover:text-foreground">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/docs/${next.slug}`} className="text-right text-muted-foreground hover:text-foreground">
              {next.title} →
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
  if (user) {
    return (
      <Screen title={title} detail={doc.description}>
        {content}
      </Screen>
    );
  }
  // The same look without the app around it: SheetPage needs the shell, which needs an account.
  return (
    <SheetScroller>
      <SheetHero>
        <div className="flex h-[212px] flex-col justify-end px-[22px] pb-6 md:h-[164px] md:flex-row md:items-end md:justify-between md:gap-6 md:px-6 md:pb-[22px]">
          <HeroText title={title} detail={doc.description}>
            <div data-on-hero>
              <Button asChild>
                <Link href="/">Open the app</Link>
              </Button>
            </div>
          </HeroText>
        </div>
      </SheetHero>
      <Sheet>
        <div className="px-[22px] pt-5 pb-[calc(40px+env(safe-area-inset-bottom))] md:max-w-[1180px] md:px-6">{content}</div>
      </Sheet>
    </SheetScroller>
  );
}
