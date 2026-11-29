import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { taskCreateSchema, taskFailSchema, taskListSchema } from "@/lib/schemas/inbox";
import { ApiError } from "../api";
import { db } from "../db";

export const taskInclude = {
  subject: { select: { id: true, name: true, code: true } },
  test: { select: { id: true, title: true, maxMarks: true, papers: { select: { code: true } }, topics: { select: { number: true, name: true } } } },
  files: { select: { id: true, name: true, mimeType: true, pages: true, role: true, size: true } },
  drafts: { select: { id: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" } },
} satisfies Prisma.AiTaskInclude;

export type TaskRow = Prisma.AiTaskGetPayload<{ include: typeof taskInclude }>;

export const taskLabel = (n: number) => `T-${n}`;

/** The short instruction the user pastes into Claude. */
export function taskPrompt(task: { number: number; kind: string }) {
  const what =
    task.kind === "EXTRACT_QUESTIONS" ? "turn it into quiz questions" : task.kind === "MARK_QUIZ" ? "mark my quiz answers" : "mark it";
  return `Use Study Tracker to process task ${taskLabel(task.number)}: read the task and its files, ${what}, and submit the result for me to review.`;
}

function view(t: TaskRow) {
  return { ...t, label: taskLabel(t.number), prompt: taskPrompt(t) };
}

async function ownedReadyFiles(userId: string, ids: string[]) {
  const files = await db.file.findMany({ where: { id: { in: ids }, userId, status: "READY" }, select: { id: true } });
  if (files.length !== new Set(ids).size) throw new ApiError(400, "Validation failed", { fileIds: "Every file must be one of your uploaded files" });
}

/** Puts work in the Claude inbox. Mark scheme files are tagged as such. */
export async function createTask(userId: string, input: z.output<typeof taskCreateSchema>) {
  const schemeIds = input.markSchemeFileIds ?? [];
  await ownedReadyFiles(userId, [...input.fileIds, ...schemeIds]);
  if (input.subjectId) {
    const s = await db.subject.findFirst({ where: { id: input.subjectId, userId } });
    if (!s) throw new ApiError(400, "Validation failed", { subjectId: "Subject not found" });
  }
  let subjectId = input.subjectId ?? null;
  if (input.testId) {
    const test = await db.test.findFirst({ where: { id: input.testId, userId } });
    if (!test) throw new ApiError(400, "Validation failed", { testId: "Test not found" });
    subjectId ??= test.subjectId;
    // Files sent for marking a test are kept with the test for revision.
    await db.file.updateMany({ where: { id: { in: [...input.fileIds, ...schemeIds] }, testId: null }, data: { testId: test.id } });
  }
  if (schemeIds.length) await db.file.updateMany({ where: { id: { in: schemeIds } }, data: { role: "MARK_SCHEME" } });
  const task = await db.aiTask.create({
    data: {
      userId,
      kind: input.kind,
      subjectId,
      testId: input.testId ?? null,
      instructions: input.instructions,
      markSchemeText: input.markSchemeText,
      files: { connect: [...input.fileIds, ...schemeIds].map((id) => ({ id })) },
    },
    include: taskInclude,
  });
  return view(task);
}

export async function listTasks(userId: string, input: z.output<typeof taskListSchema>) {
  const where: Prisma.AiTaskWhereInput =
    input.status === "open" ? { userId, status: { in: ["WAITING", "IN_PROGRESS"] } } : { userId, status: input.status };
  const tasks = await db.aiTask.findMany({ where, include: taskInclude, orderBy: { createdAt: input.status === "open" ? "asc" : "desc" }, take: 100 });
  return tasks.map(view);
}

export async function getTaskRow(userId: string, id: string) {
  const t = await db.aiTask.findFirst({ where: { id, userId }, include: taskInclude });
  if (!t) throw new ApiError(404, "Task not found");
  return t;
}

export async function getTask(userId: string, id: string) {
  return view(await getTaskRow(userId, id));
}

const HOW_TO: Record<string, string> = {
  MARK_ANSWER:
    "Look at the files with file_get_pages. Mark each question part you can see. If a mark scheme is attached (role MARK_SCHEME) or typed in markSchemeText, mark against it and set usedMarkScheme: true; otherwise mark from your own knowledge, set usedMarkScheme: false and say in the feedback that no mark scheme was given. Then call marking_submit.",
  MARK_TEST:
    "This is a whole test: go through every page with file_get_pages (5 pages per call), split it into questions and mark each one (number as printed, marks available, score, topic from the subject's topics, command word, mistake type, feedback and what a full-mark answer needed). Never invent a mark scheme: if none is attached or typed in, set usedMarkScheme: false and say so in the feedback. Then call marking_submit with all items.",
  EXTRACT_QUESTIONS:
    "Read the past paper with file_get_pages and turn its questions into quiz questions with quiz_save_extracted: multiple choice questions with their options and answer, long-answer questions with marks and the mark scheme if one is attached. Give each question its topic and the page it came from. Write maths as LaTeX ($…$) and redraw any graph or diagram the question needs as a ```graph or ```svg block (see formatting in quiz_generation_context).",
  MARK_QUIZ:
    "Each item in quizAnswers is a long answer (typed and/or a photo in files) with the question's mark scheme. Mark each against its mark scheme and call marking_submit with one item per answer, setting quizAnswerId and usedMarkScheme: true when the question has a mark scheme. Feedback is Markdown: use LaTeX for maths, and a ```graph or ```svg block when a sketch or a corrected diagram helps (see formatting in quiz_generation_context).",
};

/**
 * Everything Claude needs for a task: what to do, the subject's topics, the
 * test, the files (read them with file_get_pages) and any typed mark scheme.
 * Reading a waiting task marks it as in progress.
 */
export async function readTaskForClaude(user: { id: string }, id: string) {
  let t = await getTaskRow(user.id, id);
  if (t.status === "WAITING") {
    await db.aiTask.update({ where: { id }, data: { status: "IN_PROGRESS", claimedAt: new Date() } });
    t = await getTaskRow(user.id, id);
  }
  const topics = t.subjectId
    ? await db.topic.findMany({ where: { subjectId: t.subjectId }, orderBy: { number: "asc" }, select: { number: true, name: true } })
    : [];
  const subjects = t.subjectId ? [] : await db.subject.findMany({ where: { userId: user.id }, select: { name: true, code: true } });
  const quizAnswers = t.kind === "MARK_QUIZ" && t.quizAttemptId ? await quizAnswersForTask(t.quizAttemptId) : undefined;
  return {
    task: taskLabel(t.number),
    id: t.id,
    kind: t.kind,
    status: t.status,
    howTo: HOW_TO[t.kind],
    instructions: t.instructions,
    subject: t.subject ? { ...t.subject, topics: topics.map((x) => `${x.number}. ${x.name}`) } : null,
    subjects: t.subject ? undefined : subjects,
    test: t.test ? { title: t.test.title, maxMarks: t.test.maxMarks, papers: t.test.papers.map((p) => p.code), topics: t.test.topics.map((x) => `${x.number}. ${x.name}`) } : null,
    markSchemeProvided: !!t.markSchemeText || t.files.some((f) => f.role === "MARK_SCHEME") || !!quizAnswers?.some((a) => a.markScheme),
    markSchemeText: t.markSchemeText,
    files: t.files.map((f) => ({ id: f.id, name: f.name, role: f.role, type: f.mimeType, pages: f.pages })),
    quizAnswers,
  };
}

/** Filled in by the quiz feature: the long answers of an attempt waiting for marking. */
async function quizAnswersForTask(attemptId: string): Promise<{ quizAnswerId: string; question: string; marks: number; markScheme: string | null; answerText: string | null; fileId: string | null }[]> {
  const { quizAnswersToMark } = await import("./quiz-marking");
  return quizAnswersToMark(attemptId);
}

/** Claude reports it could not do the task; the reason is shown to the user. */
export async function failTask(userId: string, input: z.output<typeof taskFailSchema>) {
  await getTaskRow(userId, input.taskId);
  await db.aiTask.update({ where: { id: input.taskId }, data: { status: "FAILED", error: input.reason, completedAt: new Date() } });
  return getTask(userId, input.taskId);
}

export async function cancelTask(userId: string, id: string) {
  const t = await getTaskRow(userId, id);
  if (t.status === "DONE") throw new ApiError(409, "This task is already done");
  await db.aiTask.update({ where: { id }, data: { status: "CANCELLED", completedAt: new Date() } });
  return getTask(userId, id);
}

/** Puts a failed or cancelled task back in the inbox. */
export async function retryTask(userId: string, id: string) {
  const t = await getTaskRow(userId, id);
  if (!["FAILED", "CANCELLED", "NEEDS_REVIEW"].includes(t.status)) throw new ApiError(409, "Only failed, cancelled or reviewed tasks can be retried");
  await db.aiTask.update({ where: { id }, data: { status: "WAITING", error: null, claimedAt: null, completedAt: null } });
  return getTask(userId, id);
}

/** Counts for the inbox badge and Today. */
export async function inboxCounts(userId: string) {
  const [waiting, review, plans] = await Promise.all([
    db.aiTask.count({ where: { userId, status: { in: ["WAITING", "IN_PROGRESS"] } } }),
    db.aiTask.count({ where: { userId, status: "NEEDS_REVIEW" } }),
    db.revisionPlan.count({ where: { userId, status: "DRAFT" } }),
  ]);
  return { waiting, review, plans, total: waiting + review + plans };
}
