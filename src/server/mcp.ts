import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { DOCS } from "@/lib/docs-manifest";
import { hasScope } from "@/lib/scopes";
import { fieldErrors } from "@/lib/validation";
import { ApiError } from "./api";
import type { BearerUser } from "./bearer";
import { readDoc } from "./docs";
import { registerPrompts } from "./mcp-prompts";
import { ALL_OPS } from "./ops";
import { runOp } from "./ops/run";
import { McpContentResult, type OpContext } from "./ops/types";

export const MCP_INSTRUCTIONS = `Study Tracker is the user's study companion: a study timer and sessions, a calendar of tests and study blocks, test results, uploaded past papers and answers, quizzes, and a log of past paper questions with scores per topic.

- Refer to subjects by name, code or id ("Physics", "9702"), topics by number or name within the subject (3, "Dynamics"), papers by code ("P4"), and Claude inbox tasks by number ("T-12").
- Call subject_list first if you do not know the user's subjects, and subject_get for a subject's topics and papers.
- Claude inbox: when the user asks you to process a task, call task_read, look at every file with file_get_pages, then submit with marking_submit (or quiz_save_extracted for extraction tasks). Results are drafts the user reviews in the app. Never invent a mark scheme: if none was given, set usedMarkScheme false and say so in the feedback.
- Revision plans: call plan_get_context, then plan_propose. Quizzes: quiz_generation_context, then quiz_create.
- Ask before anything destructive (delete tools). Don't accept drafts or plans for the user unless they ask.
- Dates and "today"/"this week" use the user's own time zone; send times with an offset.
- Read the docs with docs_read for details on any feature.`;

type ToolResult = {
  content: ({ type: "text"; text: string } | { type: "image"; data: string; mimeType: string })[];
  isError?: boolean;
};

function ok(value: unknown): ToolResult {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

/** Turns thrown errors into tool errors the model can read and fix. */
async function run(fn: () => Promise<unknown>): Promise<ToolResult> {
  try {
    const value = await fn();
    if (value instanceof McpContentResult) return { content: value.content } as ToolResult;
    return ok(value ?? null);
  } catch (err) {
    let text = "Something went wrong";
    if (err instanceof ApiError) {
      text = err.fields ? `${err.message}: ${Object.entries(err.fields).map(([k, v]) => `${k}: ${v}`).join("; ")}` : err.message;
    } else if (err instanceof z.ZodError) {
      text = `Invalid input: ${Object.entries(fieldErrors(err)).map(([k, v]) => `${k}: ${v}`).join("; ")}`;
    } else if (err instanceof Error) {
      console.error(err);
    }
    return { content: [{ type: "text", text }], isError: true };
  }
}

/**
 * Builds an MCP server whose tools act as `user`. A new one is made per
 * request (stateless). Tools come from the op registry, the same definitions
 * the REST API uses; a token only sees the tools its scopes allow.
 */
export function buildMcpServer(user: BearerUser, baseUrl = ""): McpServer {
  const server = new McpServer({ name: "study-tracker", title: "Study Tracker", version: "2.0.0" }, { instructions: MCP_INSTRUCTIONS });
  const ctx: OpContext = { user, scopes: user.scopes, baseUrl, via: "mcp" };

  for (const op of ALL_OPS) {
    if (op.mcp && "none" in op.mcp) continue;
    if (!hasScope(user.scopes, op.scope)) continue;
    if (op.scope === "admin" && user.role !== "SUPERADMIN") continue;
    server.registerTool(
      op.name,
      {
        title: op.title,
        description: op.description,
        inputSchema: op.input,
        annotations: {
          title: op.title,
          readOnlyHint: op.readOnly ?? false,
          destructiveHint: op.destructive ?? false,
          idempotentHint: op.idempotent ?? op.readOnly ?? false,
          openWorldHint: false,
        },
      },
      (args: unknown) =>
        run(async () => {
          const result = await runOp(op, ctx, args);
          return op.toMcp ? op.toMcp(result, ctx, op.input.parse(args ?? {})) : result;
        }),
    );
  }

  registerPrompts(server);

  for (const d of DOCS) {
    server.registerResource(
      `docs-${d.slug}`,
      `docs://study-tracker/${d.slug}`,
      { title: d.title, description: d.description, mimeType: "text/markdown" },
      async (uri) => {
        const doc = await readDoc(d.slug);
        return { contents: [{ uri: uri.href, mimeType: "text/markdown", text: doc?.markdown ?? "" }] };
      },
    );
  }

  return server;
}
