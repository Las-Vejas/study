import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { MISTAKE_LABELS, MISTAKE_TYPES } from "@/lib/constants";
import { DOCS } from "@/lib/docs-manifest";
import { formatDate } from "@/lib/timezone";
import { mostCommonMistake, aggregate } from "@/lib/stats";
import { paperSchema, questionSchema, subjectSchema, topicSchema, fieldErrors } from "@/lib/validation";
import { ApiError } from "./api";
import type { BearerUser } from "./bearer";
import * as data from "./data";
import { db } from "./db";
import { readDoc } from "./docs";

export const MCP_INSTRUCTIONS = `Study Tracker is the user's log of past paper exam questions: for each question they record the subject, topic, paper, session, marks available and the score they got, plus the command word and the kind of mistake they made.

- Subjects are referred to by name, code or id (e.g. "Physics" or "9702"). Topics by number or name within a subject (e.g. 3 or "Dynamics"). Papers by code (e.g. "P4").
- Call list_subjects first if you do not know the user's subjects. Call get_subject to see a subject's topic numbers and paper codes before logging.
- To log a question use log_question. The score can never be higher than the marks, and the topic must belong to the subject.
- To help the user decide what to practise, use get_stats (weakest topics) and get_insights (trends, mistakes, command words, stale topics).
- "This week" and all dates use the user's own time zone.
- Read the docs with read_docs for details on any feature.`;

const MISTAKE_DESCRIPTION = `One of: ${MISTAKE_TYPES.join(", ")}`;

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

function ok(value: unknown): ToolResult {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

/** Turns thrown errors into tool errors the model can read and fix. */
async function run(fn: () => Promise<unknown>): Promise<ToolResult> {
  try {
    return ok(await fn());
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

// ---------- Resolving names to ids ----------

async function resolveSubject(userId: string, ref: string) {
  const needle = ref.trim().toLowerCase();
  const subjects = await db.subject.findMany({ where: { userId } });
  const match =
    subjects.find((s) => s.id === ref) ??
    subjects.find((s) => s.name.toLowerCase() === needle) ??
    subjects.find((s) => s.code?.toLowerCase() === needle) ??
    (() => {
      const partial = subjects.filter((s) => s.name.toLowerCase().includes(needle));
      return partial.length === 1 ? partial[0] : undefined;
    })();
  if (!match) {
    throw new ApiError(404, `No subject matches "${ref}". Subjects: ${subjects.map((s) => s.name).join(", ") || "none"}`);
  }
  return match;
}

async function resolveTopic(subjectId: string, ref: string | number) {
  const topics = await db.topic.findMany({ where: { subjectId }, orderBy: { number: "asc" } });
  const asNumber = typeof ref === "number" ? ref : /^\d+$/.test(ref.trim()) ? Number(ref) : null;
  const needle = String(ref).trim().toLowerCase();
  const match =
    (asNumber !== null ? topics.find((t) => t.number === asNumber) : undefined) ??
    topics.find((t) => t.id === ref) ??
    topics.find((t) => t.name.toLowerCase() === needle) ??
    (() => {
      const partial = topics.filter((t) => t.name.toLowerCase().includes(needle));
      return partial.length === 1 ? partial[0] : undefined;
    })();
  if (!match) {
    throw new ApiError(
      404,
      `No topic matches "${ref}" in this subject. Use get_subject to list topics.${topics.length ? "" : " This subject has no topics yet; add one with add_topic."}`,
    );
  }
  return match;
}

async function resolvePaper(subjectId: string, code: string) {
  const paper = await db.paper.findFirst({ where: { subjectId, code: { equals: code.trim(), mode: "insensitive" } } });
  if (!paper) throw new ApiError(404, `No paper "${code}" in this subject. Use get_subject to list papers.`);
  return paper;
}

type QuestionWithRefs = Awaited<ReturnType<typeof data.getQuestion>>;

function describeQuestion(q: QuestionWithRefs, timeZone: string) {
  return {
    id: q.id,
    subject: q.subject.name,
    paper: q.paper?.code ?? null,
    session: q.session,
    variant: q.variant || null,
    question: q.questionNumber,
    topic: `${q.topic.number}. ${q.topic.name}`,
    subtopic: q.subtopic,
    score: `${q.scoreGained}/${q.marks}`,
    percent: Math.round((q.scoreGained / q.marks) * 100),
    commandWord: q.commandWord,
    mistake: q.mistakeType === "NONE" ? null : MISTAKE_LABELS[q.mistakeType],
    notes: q.notes,
    logged: formatDate(q.createdAt, timeZone),
  };
}

const questionFields = {
  session: z.string().describe('Exam session, e.g. "June 2023"'),
  variant: z.string().optional().describe('e.g. "Variant 2"; leave out if none'),
  question_number: z.string().describe('Question number as printed, e.g. "3(b)"'),
  subtopic: z.string().optional(),
  marks: z.number().int().min(1).describe("Marks available"),
  score: z.number().int().min(0).describe("Marks gained; cannot exceed marks"),
  command_word: z.string().optional().describe('e.g. "Explain", "Calculate"'),
  mistake_type: z.enum(MISTAKE_TYPES).optional().describe(MISTAKE_DESCRIPTION),
  notes: z.string().optional(),
};

/** Builds an MCP server whose tools act as `user`. A new one is made per request (stateless). */
export function buildMcpServer(user: BearerUser): McpServer {
  const server = new McpServer(
    { name: "study-tracker", title: "Study Tracker", version: "1.0.0" },
    { instructions: MCP_INSTRUCTIONS },
  );
  const tz = user.timeZone;

  server.registerTool(
    "list_subjects",
    {
      title: "List subjects",
      description: "List the user's subjects with how many topics, papers and questions each has.",
      annotations: { readOnlyHint: true },
    },
    () =>
      run(async () =>
        (await data.listSubjects(user.id)).map((s) => ({
          id: s.id,
          name: s.name,
          code: s.code,
          level: s.level,
          topics: s._count.topics,
          papers: s._count.papers,
          questions: s._count.questions,
        })),
      ),
  );

  server.registerTool(
    "get_subject",
    {
      title: "Get a subject",
      description: "A subject's topics (with numbers) and papers (with codes).",
      inputSchema: { subject: z.string().describe("Subject name, code or id") },
      annotations: { readOnlyHint: true },
    },
    ({ subject }) =>
      run(async () => {
        const s = await resolveSubject(user.id, subject);
        const [topics, papers] = await Promise.all([data.listTopics(user.id, s.id), data.listPapers(user.id, s.id)]);
        return {
          id: s.id,
          name: s.name,
          code: s.code,
          level: s.level,
          topics: topics.map((t) => ({ number: t.number, name: t.name, level: t.level, questions: t._count.questions })),
          papers: papers.map((p) => ({ code: p.code, name: p.name })),
        };
      }),
  );

  server.registerTool(
    "log_question",
    {
      title: "Log a question",
      description: "Record a past paper question and the score the user got on it.",
      inputSchema: {
        subject: z.string().describe("Subject name, code or id"),
        topic: z.union([z.number().int(), z.string()]).describe("Topic number or name within the subject"),
        paper: z.string().optional().describe('Paper code, e.g. "P2"'),
        ...questionFields,
      },
    },
    (args) =>
      run(async () => {
        const s = await resolveSubject(user.id, args.subject);
        const t = await resolveTopic(s.id, args.topic);
        const p = args.paper ? await resolvePaper(s.id, args.paper) : null;
        const input = questionSchema.parse({
          subjectId: s.id,
          topicId: t.id,
          paperId: p?.id ?? null,
          session: args.session,
          variant: args.variant,
          questionNumber: args.question_number,
          subtopic: args.subtopic,
          marks: args.marks,
          scoreGained: args.score,
          commandWord: args.command_word,
          mistakeType: args.mistake_type ?? "NONE",
          notes: args.notes,
        });
        const q = await data.createQuestion(user.id, input);
        return { logged: describeQuestion(q, tz) };
      }),
  );

  server.registerTool(
    "list_questions",
    {
      title: "List questions",
      description: "Logged questions, newest first, with optional filters.",
      inputSchema: {
        subject: z.string().optional().describe("Subject name, code or id"),
        topic: z.union([z.number().int(), z.string()]).optional().describe("Topic number or name (needs subject)"),
        paper: z.string().optional().describe("Paper code (needs subject)"),
        mistake_type: z.enum(MISTAKE_TYPES).optional(),
        min_percent: z.number().min(0).max(100).optional(),
        max_percent: z.number().min(0).max(100).optional(),
        oldest_first: z.boolean().optional(),
        limit: z.number().int().min(1).max(200).optional().describe("Default 20"),
      },
      annotations: { readOnlyHint: true },
    },
    (args) =>
      run(async () => {
        const s = args.subject ? await resolveSubject(user.id, args.subject) : null;
        if ((args.topic !== undefined || args.paper) && !s) throw new ApiError(400, "Give a subject when filtering by topic or paper");
        const t = s && args.topic !== undefined ? await resolveTopic(s.id, args.topic) : null;
        const p = s && args.paper ? await resolvePaper(s.id, args.paper) : null;
        const rows = await data.findQuestions(
          user.id,
          {
            subjectId: s?.id,
            topicId: t?.id,
            paperId: p?.id,
            mistakeType: args.mistake_type,
            minScore: args.min_percent,
            maxScore: args.max_percent,
          },
          args.oldest_first ? "oldest" : "newest",
          args.limit ?? 20,
        );
        return { count: rows.length, questions: rows.map((q) => describeQuestion(q, tz)) };
      }),
  );

  server.registerTool(
    "update_question",
    {
      title: "Update a question",
      description: "Change fields of a logged question. Only the fields you pass are changed.",
      inputSchema: {
        id: z.string().describe("Question id from list_questions"),
        topic: z.union([z.number().int(), z.string()]).optional().describe("New topic number or name (same subject)"),
        paper: z.string().optional().describe('Paper code, or "" to clear'),
        ...Object.fromEntries(Object.entries(questionFields).map(([k, v]) => [k, v.optional()])),
      } as Record<string, z.ZodType>,
    },
    (args: Record<string, unknown>) =>
      run(async () => {
        const q = await data.getQuestion(user.id, String(args.id));
        const t = args.topic !== undefined ? await resolveTopic(q.subjectId, args.topic as string | number) : null;
        const paperId =
          args.paper === undefined ? q.paperId : args.paper === "" ? null : (await resolvePaper(q.subjectId, String(args.paper))).id;
        const pick = <T,>(key: string, current: T) => (args[key] !== undefined ? args[key] : current);
        const input = questionSchema.parse({
          subjectId: q.subjectId,
          topicId: t?.id ?? q.topicId,
          paperId,
          session: pick("session", q.session),
          variant: pick("variant", q.variant),
          questionNumber: pick("question_number", q.questionNumber),
          subtopic: pick("subtopic", q.subtopic),
          marks: pick("marks", q.marks),
          scoreGained: pick("score", q.scoreGained),
          commandWord: pick("command_word", q.commandWord),
          mistakeType: pick("mistake_type", q.mistakeType),
          notes: pick("notes", q.notes),
        });
        const updated = await data.updateQuestion(user.id, q.id, input);
        return { updated: describeQuestion(updated, tz) };
      }),
  );

  server.registerTool(
    "delete_question",
    {
      title: "Delete a question",
      description: "Permanently delete a logged question. Confirm with the user first.",
      inputSchema: { id: z.string() },
      annotations: { destructiveHint: true },
    },
    ({ id }) =>
      run(async () => {
        await data.deleteQuestion(user.id, id);
        return { deleted: id };
      }),
  );

  server.registerTool(
    "get_stats",
    {
      title: "Dashboard stats",
      description:
        "Average score (marks gained / marks available), questions this week (since Monday in the user's time zone), per-topic or per-subject averages and the 5 weakest topics with at least 3 questions.",
      inputSchema: { subject: z.string().optional().describe("Leave out for all subjects") },
      annotations: { readOnlyHint: true },
    },
    ({ subject }) =>
      run(async () => {
        const s = subject ? await resolveSubject(user.id, subject) : null;
        const stats = await data.loadStats(user, s?.id ?? null);
        return {
          view: s?.name ?? "All subjects",
          timeZone: tz,
          averagePercent: stats.overall.averagePercent,
          marks: `${stats.overall.gained}/${stats.overall.marks}`,
          questions: stats.overall.questions,
          questionsThisWeek: stats.questionsThisWeek,
          weakestTopics: stats.weakestTopics.map((t) => ({ topic: `${t.number}. ${t.name}`, averagePercent: t.averagePercent, questions: t.questions })),
          ...(s
            ? { topics: stats.topics.filter((t) => t.questions > 0).map((t) => ({ topic: `${t.number}. ${t.name}`, averagePercent: t.averagePercent, questions: t.questions })) }
            : { subjects: stats.subjects.map((x) => ({ subject: x.name, averagePercent: x.averagePercent, questions: x.questions })) }),
        };
      }),
  );

  server.registerTool(
    "get_insights",
    {
      title: "Insights",
      description:
        "Deeper analysis: weekly score trend (12 weeks), mistake breakdown, scores by command word and by paper, practice streak, topics not practised for 3+ weeks, and topics improving or slipping (last 4 weeks vs before).",
      inputSchema: { subject: z.string().optional().describe("Leave out for all subjects") },
      annotations: { readOnlyHint: true },
    },
    ({ subject }) =>
      run(async () => {
        const s = subject ? await resolveSubject(user.id, subject) : null;
        const i = await data.loadInsights(user, s?.id ?? null);
        return {
          view: s?.name ?? "All subjects",
          ...i,
          mistakes: i.mistakes.map((m) => ({ ...m, label: MISTAKE_LABELS[m.type] })),
          staleTopics: i.staleTopics.map((t) => ({ topic: `${t.number}. ${t.name}`, daysAgo: t.daysAgo })),
        };
      }),
  );

  server.registerTool(
    "get_topic",
    {
      title: "Topic detail",
      description: "One topic's average score, most common mistake and its most recent questions.",
      inputSchema: {
        subject: z.string().describe("Subject name, code or id"),
        topic: z.union([z.number().int(), z.string()]).describe("Topic number or name"),
      },
      annotations: { readOnlyHint: true },
    },
    ({ subject, topic }) =>
      run(async () => {
        const s = await resolveSubject(user.id, subject);
        const t = await resolveTopic(s.id, topic);
        const qs = await data.findQuestions(user.id, { topicId: t.id });
        const a = aggregate(qs);
        const m = mostCommonMistake(qs);
        return {
          topic: `${t.number}. ${t.name}`,
          subject: s.name,
          averagePercent: a.averagePercent,
          questions: a.questions,
          mostCommonMistake: m ? { type: MISTAKE_LABELS[m.type], count: m.count } : null,
          recent: qs.slice(0, 10).map((q) => describeQuestion(q, tz)),
        };
      }),
  );

  server.registerTool(
    "add_subject",
    {
      title: "Add a subject",
      description: "Create a new subject.",
      inputSchema: {
        name: z.string(),
        code: z.string().optional().describe('Syllabus code, e.g. "9701"'),
        level: z.string().optional().describe('e.g. "A Level"'),
        colour: z.string().optional().describe("Hex colour like #7c3aed"),
      },
    },
    (args) =>
      run(async () => {
        const s = await data.createSubject(user.id, subjectSchema.parse(args));
        return { created: { id: s.id, name: s.name } };
      }),
  );

  server.registerTool(
    "add_topic",
    {
      title: "Add a topic",
      description: "Add a topic to a subject. The number defaults to the next free number.",
      inputSchema: {
        subject: z.string(),
        name: z.string(),
        number: z.number().int().min(1).optional(),
        level: z.string().optional().describe('e.g. "AS" or "A2"'),
      },
    },
    (args) =>
      run(async () => {
        const s = await resolveSubject(user.id, args.subject);
        const last = await db.topic.findFirst({ where: { subjectId: s.id }, orderBy: { number: "desc" } });
        const t = await data.createTopic(
          user.id,
          topicSchema.parse({ subjectId: s.id, number: args.number ?? (last?.number ?? 0) + 1, name: args.name, level: args.level }),
        );
        return { created: { subject: s.name, number: t.number, name: t.name } };
      }),
  );

  server.registerTool(
    "add_paper",
    {
      title: "Add a paper",
      description: "Add a paper (e.g. P1) to a subject.",
      inputSchema: { subject: z.string(), code: z.string(), name: z.string() },
    },
    (args) =>
      run(async () => {
        const s = await resolveSubject(user.id, args.subject);
        const p = await data.createPaper(user.id, paperSchema.parse({ subjectId: s.id, code: args.code, name: args.name }));
        return { created: { subject: s.name, code: p.code, name: p.name } };
      }),
  );

  server.registerTool(
    "read_docs",
    {
      title: "Read the docs",
      description: `Read a Study Tracker docs page. Pages: ${DOCS.map((d) => d.slug).join(", ")}. Leave out page for the list.`,
      inputSchema: { page: z.string().optional() },
      annotations: { readOnlyHint: true },
    },
    ({ page }) =>
      run(async () => {
        if (!page) return DOCS.map((d) => `${d.slug}: ${d.title}. ${d.description}`).join("\n");
        const doc = await readDoc(page);
        if (!doc) throw new ApiError(404, `No docs page "${page}". Pages: ${DOCS.map((d) => d.slug).join(", ")}`);
        return doc.markdown;
      }),
  );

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
