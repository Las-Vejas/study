import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocScreen } from "@/components/docs/doc-screen";
import { findDoc } from "@/lib/docs-manifest";

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = findDoc(slug);
  return doc ? { title: `${doc.title}, Docs`, description: doc.description } : {};
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  if (slug === "index") notFound();
  return <DocScreen slug={slug} />;
}
