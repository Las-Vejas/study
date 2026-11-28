import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/docs/markdown";
import { DOCS, findDoc } from "@/lib/docs-manifest";
import { readDoc } from "@/server/docs";

export function generateStaticParams() {
  return DOCS.filter((d) => d.slug !== "index").map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = findDoc(slug);
  return doc ? { title: `${doc.title} · Docs`, description: doc.description } : {};
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  if (slug === "index") notFound();
  const doc = await readDoc(slug);
  if (!doc) notFound();
  const i = DOCS.findIndex((d) => d.slug === slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];
  return (
    <>
      <Markdown>{doc.markdown}</Markdown>
      <nav className="mt-12 flex justify-between gap-4 border-t pt-6 text-sm">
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
    </>
  );
}
