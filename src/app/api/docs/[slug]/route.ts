import { readDoc } from "@/server/docs";

// Raw Markdown for agents. /docs/<slug>.md is rewritten here (next.config.ts).
export async function GET(_req: Request, ctx: RouteContext<"/api/docs/[slug]">) {
  const { slug } = await ctx.params;
  const doc = await readDoc(slug);
  if (!doc) return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(doc.markdown, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
