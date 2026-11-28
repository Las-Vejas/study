import type { Metadata } from "next";
import { Markdown } from "@/components/docs/markdown";
import { readDoc } from "@/server/docs";

export const metadata: Metadata = { title: "Docs" };

export default async function DocsHome() {
  const doc = await readDoc("index");
  return <Markdown>{doc!.markdown}</Markdown>;
}
