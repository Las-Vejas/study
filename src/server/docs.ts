import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DOCS, findDoc } from "@/lib/docs-manifest";

// Docs are Markdown files in /docs at the project root (copied into the Docker image).
const DOCS_DIR = path.join(process.cwd(), "docs");

export async function readDoc(slug: string): Promise<{ slug: string; title: string; description: string; markdown: string } | null> {
  const doc = findDoc(slug);
  if (!doc) return null;
  const markdown = await readFile(path.join(DOCS_DIR, `${doc.slug}.md`), "utf8");
  return { ...doc, markdown };
}

/** llms.txt: a short index of the docs for AI agents (https://llmstxt.org). */
export function llmsIndex(baseUrl: string): string {
  const lines = [
    "# Study Tracker",
    "",
    "> Log past paper questions, record scores and see which topics to practise. Multi-user, with an MCP server for AI assistants.",
    "",
    `MCP server: ${baseUrl}/api/mcp (Streamable HTTP, OAuth or personal access token).`,
    `Full docs in one file: ${baseUrl}/llms-full.txt`,
    "",
    "## Docs",
    "",
    ...DOCS.map((d) => `- [${d.title}](${baseUrl}/docs/${d.slug}.md): ${d.description}`),
    "",
  ];
  return lines.join("\n");
}

export async function llmsFull(): Promise<string> {
  const parts = await Promise.all(DOCS.map((d) => readDoc(d.slug)));
  return parts
    .filter((p) => p !== null)
    .map((p) => `<!-- docs/${p.slug}.md -->\n\n${p.markdown.trim()}\n`)
    .join("\n\n---\n\n");
}
