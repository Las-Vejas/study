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
    "> A study companion: study timer and sessions, calendar with tests and revision plans, test results, files, quizzes, and marking with Claude through MCP. The app never calls an AI model itself; Claude does the AI work through the MCP server.",
    "",
    `MCP server: ${baseUrl}/api/mcp (Streamable HTTP, OAuth or personal access token; scopes read, write, files, admin).`,
    `HTTP API: ${baseUrl}/api (OpenAPI: ${baseUrl}/api/openapi.json)`,
    `Full docs in one file: ${baseUrl}/llms-full.txt`,
    "",
    "To process a Claude inbox task such as T-12: call task_read, read each file with file_get_pages, then marking_submit (or quiz_save_extracted). Never invent a mark scheme.",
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
