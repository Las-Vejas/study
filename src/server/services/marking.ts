import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { draftAcceptSchema, draftItemUpdateSchema, draftListSchema, draftRejectSchema, markingSubmitSchema } from "@/lib/schemas/inbox";
import { questionSchema } from "@/lib/validation";
import { ApiError } from "../api";
import { createQuestion, createTopic } from "../data";
import { db } from "../db";
import { resolvePaper } from "../refs";
import { getTaskRow, taskLabel } from "./tasks";

const NO_SCHEME_NOTE = "No mark scheme was provided, so these marks are Claude's estimate.";

const draftInclude = {
  task: { select: { id: true, number: true, kind: true, status: true, testId: true, subjectId: true, quizAttemptId: true, test: { select: { id: true, title: true } } } },
  items: {
    orderBy: { position: "asc" },
    include: { file: { select: { id: true, name: true, mimeType: true } } },
  },
} satisfies Prisma.MarkingDraftInclude;

type DraftRow = Prisma.MarkingDraftGetPayload<{ include: typeof draftInclude }>;

async function view(d: DraftRow) {
  const topicIds = d.items.map((i) => i.topicId).filter((x): x is string => !!x);
  const subjectIds = [...new Set(d.items.map((i) => i.subjectId))];
  const [topics, subjects] = await Promise.all([
    db.topic.findMany({ where: { id: { in: topicIds } }, select: { id: true, number: true, name: true } }),
    db.subject.findMany({ where: { id: { in: subjectIds } }, select: { id: true, name: true } }),
  ]);
  const t = new Map(topics.map((x) => [x.id, x]));
  const s = new Map(subjects.map((x) => [x.id, x]));
  const included = d.items.filter((i) => i.include);
  return {
    ...d,
    taskLabel: taskLabel(d.task.number),
    totals: { score: included.reduce((a, i) => a + i.score, 0), marks: included.reduce((a, i) => a + i.marks, 0) },
    items: d.items.map((i) => ({ ...i, topic: i.topicId ? (t.get(i.topicId) ?? null) : null, subject: s.get(i.subjectId) ?? null })),
  };
}

function hasMarkScheme(task: Awaited<ReturnType<typeof getTaskRow>>) {
  return !!task.markSchemeText || task.files.some((f) => f.role === "MARK_SCHEME") || task.kind === "MARK_QUIZ";
}

/**
 * Claude's marks for a task. Saved as a draft the user reviews; nothing
 * becomes a question log until they accept it. Marks given without a mark
 * scheme are flagged as such.
 */
export async function submitMarking(userId: string, input: z.output<typeof markingSubmitSchema>) {
  const task = await getTaskRow(userId, input.taskId);
  if (task.kind === "EXTRACT_QUESTIONS") throw new ApiError(400, "This task asks for quiz questions: use quiz_save_extracted");
  if (["DONE", "CANCELLED"].includes(task.status)) throw new ApiError(409, `Task ${taskLabel(task.number)} is ${task.status.toLowerCase()}`);
  const schemeAvailable = hasMarkScheme(task);
  const fileIds = new Set(task.files.map((f) => f.id));

  const items: Prisma.MarkingDraftItemCreateWithoutDraftInput[] = [];
  for (const [position, item] of input.items.entries()) {
    if (item.quizAnswerId) {
      const { quizAnswerRefs } = await import("./quiz-marking");
      const refs = await quizAnswerRefs(item.quizAnswerId);
      if (!refs || refs.attemptId !== task.quizAttemptId) throw new ApiError(400, "Validation failed", { [`items.${position}.quizAnswerId`]: "Not an answer in this task" });
      item.subjectId ??= refs.subjectId;
      item.topicId ??= refs.topicId;
    }
    const subjectId = item.subjectId ?? task.subjectId;
    if (!subjectId) throw new ApiError(400, "Validation failed", { [`items.${position}.subjectId`]: "Give the subject (the task has none)" });
    const subject = await db.subject.findFirst({ where: { id: subjectId, userId }, select: { id: true } });
    if (!subject) throw new ApiError(400, "Validation failed", { [`items.${position}.subjectId`]: "Subject not found" });
    if (item.topicId) {
      const ok = await db.topic.findFirst({ where: { id: item.topicId, subjectId } });
      if (!ok) throw new ApiError(400, "Validation failed", { [`items.${position}.topicId`]: "Topic is not in this subject" });
    }
    if (item.usedMarkScheme && !schemeAvailable) {
      throw new ApiError(400, "Validation failed", {
        [`items.${position}.usedMarkScheme`]: "No mark scheme was provided with this task. Set usedMarkScheme to false and say so in the feedback.",
      });
    }
    if (item.fileId && !fileIds.has(item.fileId)) throw new ApiError(400, "Validation failed", { [`items.${position}.fileId`]: "Not one of this task's files" });
    const paper = item.paper ? await resolvePaper(subjectId, item.paper).catch(() => null) : null;
    const feedback = !item.usedMarkScheme && !/mark scheme/i.test(item.feedback) ? `${NO_SCHEME_NOTE} ${item.feedback}` : item.feedback;
    items.push({
      position,
      questionNumber: item.questionNumber,
      subjectId,
      topicId: item.topicId ?? null,
      suggestedTopic: item.suggestedTopic,
      paperId: paper?.id ?? null,
      session: item.session,
      marks: item.marks,
      score: item.score,
      commandWord: item.commandWord,
      mistakeType: item.mistakeType,
      feedback,
      fullMarkAnswer: item.fullMarkAnswer,
      confidence: item.confidence,
      usedMarkScheme: item.usedMarkScheme,
      file: item.fileId ? { connect: { id: item.fileId } } : undefined,
      page: item.page ?? null,
      quizAnswerId: item.quizAnswerId ?? null,
    });
  }

  const draft = await db.$transaction(async (tx) => {
    // A new submission replaces a draft that has not been reviewed yet.
    await tx.markingDraft.deleteMany({ where: { taskId: task.id, status: "PENDING_REVIEW" } });
    const d = await tx.markingDraft.create({ data: { userId, taskId: task.id, summary: input.summary, items: { create: items } } });
    await tx.aiTask.update({ where: { id: task.id }, data: { status: "NEEDS_REVIEW", error: null } });
    return d;
  });
  return { draftId: draft.id, task: taskLabel(task.number), items: items.length, message: "Saved as a draft. The user will review it in the app." };
}

export async function listDrafts(userId: string, input: z.output<typeof draftListSchema>) {
  const rows = await db.markingDraft.findMany({
    where: { userId, ...(input.status ? { status: input.status } : {}) },
    include: draftInclude,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return Promise.all(rows.map(view));
}

async function draftRow(userId: string, id: string) {
  const d = await db.markingDraft.findFirst({ where: { id, userId }, include: draftInclude });
  if (!d) throw new ApiError(404, "Draft not found");
  return d;
}

export async function getDraft(userId: string, id: string) {
  return view(await draftRow(userId, id));
}

/** The subject of a draft item (topic names are looked up in it). */
export async function draftItemSubject(userId: string, itemId: string) {
  const item = await db.markingDraftItem.findFirst({ where: { id: itemId, draft: { userId } }, select: { subjectId: true } });
  return item?.subjectId ?? null;
}

/** The user (or Claude, when asked) corrects one item before accepting. */
export async function updateDraftItem(userId: string, input: z.output<typeof draftItemUpdateSchema>) {
  const item = await db.markingDraftItem.findFirst({ where: { id: input.itemId, draft: { userId } }, include: { draft: true } });
  if (!item) throw new ApiError(404, "Draft item not found");
  if (item.draft.status !== "PENDING_REVIEW") throw new ApiError(409, "This draft has already been reviewed");
  if (input.topicId) {
    const ok = await db.topic.findFirst({ where: { id: input.topicId, subjectId: item.subjectId } });
    if (!ok) throw new ApiError(400, "Validation failed", { topicId: "Topic is not in this subject" });
  }
  const marks = input.marks ?? item.marks;
  const score = input.score ?? item.score;
  if (score > marks) throw new ApiError(400, "Validation failed", { score: "Score cannot be higher than marks" });
  await db.markingDraftItem.update({
    where: { id: item.id },
    data: {
      questionNumber: input.questionNumber,
      topicId: input.topicId,
      suggestedTopic: input.suggestedTopic,
      marks,
      score,
      commandWord: input.commandWord,
      mistakeType: input.mistakeType,
      feedback: input.feedback,
      include: input.include,
    },
  });
  return getDraft(userId, item.draftId);
}

/**
 * Turns the included items into question logs (linked to the task's test and
 * file), optionally creating Claude's suggested topics, adds the test result
 * from the questions when the test has none, and closes the task.
 */
export async function acceptDraft(userId: string, input: z.output<typeof draftAcceptSchema>) {
  const draft = await draftRow(userId, input.id);
  if (draft.status !== "PENDING_REVIEW") throw new ApiError(409, "This draft has already been reviewed");
  const items = draft.items.filter((i) => i.include);
  if (!items.length) throw new ApiError(400, "Tick at least one question to accept");
  const missing = items.filter((i) => !i.topicId && !(input.createSuggestedTopics && i.suggestedTopic));
  if (missing.length) {
    throw new ApiError(400, `Choose a topic for question ${missing.map((i) => i.questionNumber).join(", ")} (or create Claude's suggested topics)`, {
      topicId: "Required",
    });
  }
  const task = draft.task;
  const test = task.testId ? await db.test.findUnique({ where: { id: task.testId } }) : null;
  const source = task.kind === "MARK_QUIZ" ? "QUIZ" : test ? "TEST" : "PAST_PAPER";
  const createdTopics = new Map<string, string>();
  const logs: string[] = [];

  for (const item of items) {
    let topicId = item.topicId;
    if (!topicId && item.suggestedTopic) {
      const key = `${item.subjectId}:${item.suggestedTopic.toLowerCase()}`;
      topicId = createdTopics.get(key) ?? null;
      if (!topicId) {
        const existing = await db.topic.findFirst({ where: { subjectId: item.subjectId, name: { equals: item.suggestedTopic, mode: "insensitive" } } });
        const last = await db.topic.findFirst({ where: { subjectId: item.subjectId }, orderBy: { number: "desc" } });
        topicId = existing?.id ?? (await createTopic(userId, { subjectId: item.subjectId, number: (last?.number ?? 0) + 1, name: item.suggestedTopic, level: null })).id;
        createdTopics.set(key, topicId);
      }
    }
    const notes = [item.feedback, item.fullMarkAnswer ? `Full marks needed: ${item.fullMarkAnswer}` : null].filter(Boolean).join("\n\n").slice(0, 2000);
    const q = await createQuestion(
      userId,
      questionSchema.parse({
        subjectId: item.subjectId,
        topicId,
        paperId: item.paperId,
        session: item.session ?? test?.title ?? (source === "QUIZ" ? "Quiz" : `Marked by Claude (${taskLabel(task.number)})`),
        questionNumber: item.questionNumber,
        marks: item.marks,
        scoreGained: item.score,
        commandWord: item.commandWord,
        mistakeType: item.mistakeType,
        notes,
        testId: test?.id ?? null,
        source,
      }),
    );
    await db.questionLog.update({ where: { id: q.id }, data: { fileId: item.fileId, filePage: item.page } });
    await db.markingDraftItem.update({ where: { id: item.id }, data: { questionLogId: q.id } });
    item.questionLogId = q.id;
    logs.push(q.id);
  }

  if (task.kind === "MARK_QUIZ") {
    const { applyQuizMarking } = await import("./quiz-marking-apply");
    await applyQuizMarking(items);
  }
  // A test marked by Claude gets its total from the questions, unless the user entered one.
  if (test && test.score === null && !test.scoreFromQuestions) {
    await db.test.update({ where: { id: test.id }, data: { scoreFromQuestions: true, resultAt: test.resultAt ?? new Date() } });
  }
  await db.$transaction([
    db.markingDraft.update({ where: { id: draft.id }, data: { status: "ACCEPTED", reviewedAt: new Date() } }),
    db.aiTask.update({ where: { id: task.id }, data: { status: "DONE", completedAt: new Date() } }),
  ]);
  return { accepted: logs.length, questionLogIds: logs, createdTopics: createdTopics.size, testId: test?.id ?? null };
}

export async function rejectDraft(userId: string, input: z.output<typeof draftRejectSchema>) {
  const draft = await draftRow(userId, input.id);
  if (draft.status !== "PENDING_REVIEW") throw new ApiError(409, "This draft has already been reviewed");
  await db.$transaction([
    db.markingDraft.update({ where: { id: draft.id }, data: { status: "REJECTED", reviewedAt: new Date() } }),
    db.aiTask.update({
      where: { id: draft.taskId },
      data: input.retry ? { status: "WAITING", claimedAt: null } : { status: "CANCELLED", completedAt: new Date() },
    }),
  ]);
  return getDraft(userId, draft.id);
}
