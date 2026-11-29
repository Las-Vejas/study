import "server-only";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

/**
 * One-click flows for clients that support MCP prompts. The same requests work
 * as plain sentences in clients that don't (see docs/claude-inbox.md).
 */
export const PROMPTS = [
  {
    name: "process_task",
    title: "Process a Claude inbox task",
    description: "Mark or extract the task the app gave you a number for (e.g. T-12).",
    args: { task: z.string().describe('Task number, e.g. "T-12"') },
    text: (a: Record<string, string>) =>
      `Use Study Tracker to process task ${a.task}. Call task_read first and follow its howTo: look at every file with file_get_pages, then submit the result (marking_submit, or quiz_save_extracted for extraction). Tell me when the draft is ready for me to review in the app.`,
  },
  {
    name: "mark_latest_upload",
    title: "Mark my latest upload",
    description: "Find the oldest waiting marking task and mark it.",
    args: {},
    text: () =>
      "Use Study Tracker: call task_list and take the oldest waiting task. Read it with task_read, look at its files with file_get_pages, mark it and call marking_submit (or quiz_save_extracted for an extraction task). Never invent a mark scheme. Then tell me the total and that the draft is ready to review in the app.",
  },
  {
    name: "plan_next_test",
    title: "Plan my revision for my next test",
    description: "Read the planning context and propose study blocks for review.",
    args: {},
    text: () =>
      "Use Study Tracker to plan my revision for my next test. Call plan_get_context, then propose study blocks with plan_propose inside my availability windows, focused on the topics the test covers and my weakest topics. Explain the plan briefly; I will accept or edit it in the app.",
  },
  {
    name: "quiz_weakest_topic",
    title: "Quiz me on my weakest topic",
    description: "Make a short quiz on the weakest topics and save it.",
    args: {},
    text: () =>
      "Use Study Tracker to quiz me on my weakest topics: call quiz_generation_context, then make a 10-question quiz (mostly multiple choice with explanations, plus two long-answer questions with mark schemes), using LaTeX for maths and a graph or diagram where a question needs one, and save it with quiz_create. Tell me when it's ready to take in the app.",
  },
] as const;

export function registerPrompts(server: McpServer) {
  for (const p of PROMPTS) {
    server.registerPrompt(p.name, { title: p.title, description: p.description, argsSchema: p.args }, (args: Record<string, string>) => ({
      messages: [{ role: "user" as const, content: { type: "text" as const, text: p.text(args ?? {}) } }],
    }));
  }
}
