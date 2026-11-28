import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import { testTotals } from "@/lib/grades";
import type { testCreateSchema, testListSchema, testResultSchema, testUpdateSchema } from "@/lib/schemas/calendar";
import { ApiError } from "../api";
import { db } from "../db";
import { assertSubjectTopic } from "./common";

const testInclude = {
  subject: { select: { id: true, name: true, colour: true, targetGrade: true, targetPercent: true } },
  papers: { select: { id: true, code: true, name: true } },
  topics: { select: { id: true, number: true, name: true }, orderBy: { number: "asc" } },
  questions: { select: { marks: true, scoreGained: true } },
} satisfies Prisma.TestInclude;

type TestRow = Prisma.TestGetPayload<{ include: typeof testInclude }>;

/** A test with its totals, percentage, grade and status worked out. */
function view(t: TestRow) {
  const totals = testTotals(t, t.questions);
  const { questions, ...rest } = t;
  void questions;
  return { ...rest, status: totals.hasResult ? ("completed" as const) : ("upcoming" as const), totals };
}
export type TestView = ReturnType<typeof view>;

async function resolvePaperIds(subjectId: string, refs: string[] | undefined) {
  if (!refs) return undefined;
  const papers = await db.paper.findMany({ where: { subjectId } });
  return refs.map((r) => {
    const p = papers.find((x) => x.id === r || x.code.toLowerCase() === r.trim().toLowerCase());
    if (!p) throw new ApiError(400, "Validation failed", { paperIds: `No paper "${r}" in this subject` });
    return p.id;
  });
}

async function assertTopics(subjectId: string, topicIds: string[] | undefined) {
  if (!topicIds?.length) return;
  const n = await db.topic.count({ where: { id: { in: topicIds }, subjectId } });
  if (n !== new Set(topicIds).size) throw new ApiError(400, "Validation failed", { topicIds: "Every topic must belong to the test's subject" });
}

export async function listTests(userId: string, f: z.output<typeof testListSchema>) {
  const rows = await db.test.findMany({
    where: { userId, ...(f.subjectId ? { subjectId: f.subjectId } : {}) },
    include: testInclude,
    orderBy: { startsAt: f.status === "upcoming" ? "asc" : "desc" },
  });
  const views = rows.map(view).filter((t) => f.status === "all" || t.status === f.status);
  return f.limit ? views.slice(0, f.limit) : views;
}

export async function getTest(userId: string, id: string) {
  const t = await db.test.findFirst({ where: { id, userId }, include: testInclude });
  if (!t) throw new ApiError(404, "Test not found");
  const questions = await db.questionLog.findMany({
    where: { testId: id },
    include: { topic: { select: { id: true, number: true, name: true } }, paper: { select: { id: true, code: true } } },
    orderBy: { questionNumber: "asc" },
  });
  return { ...view(t), questionLogs: questions };
}

export async function createTest(userId: string, input: z.output<typeof testCreateSchema>) {
  await assertSubjectTopic(userId, input.subjectId);
  const paperIds = await resolvePaperIds(input.subjectId, input.paperIds);
  await assertTopics(input.subjectId, input.topicIds);
  const t = await db.test.create({
    data: {
      userId,
      subjectId: input.subjectId,
      title: input.title,
      kind: input.kind,
      startsAt: new Date(input.startsAt),
      durationMinutes: input.durationMinutes ?? null,
      location: input.location,
      notes: input.notes,
      maxMarks: input.maxMarks ?? null,
      gradeBoundaries: (input.gradeBoundaries ?? undefined) as Prisma.InputJsonValue | undefined,
      papers: paperIds ? { connect: paperIds.map((id) => ({ id })) } : undefined,
      topics: input.topicIds ? { connect: input.topicIds.map((id) => ({ id })) } : undefined,
    },
    include: testInclude,
  });
  return view(t);
}

export async function updateTest(userId: string, input: z.output<typeof testUpdateSchema>) {
  const existing = await db.test.findFirst({ where: { id: input.id, userId } });
  if (!existing) throw new ApiError(404, "Test not found");
  const subjectId = input.subjectId ?? existing.subjectId;
  if (subjectId !== existing.subjectId) {
    await assertSubjectTopic(userId, subjectId);
    const linked = await db.questionLog.count({ where: { testId: existing.id } });
    if (linked) throw new ApiError(409, "This test has question logs from its subject; its subject cannot change");
  }
  const paperIds = await resolvePaperIds(subjectId, input.paperIds);
  await assertTopics(subjectId, input.topicIds);
  const t = await db.test.update({
    where: { id: existing.id },
    data: {
      subjectId,
      title: input.title,
      kind: input.kind,
      startsAt: input.startsAt ? new Date(input.startsAt) : undefined,
      durationMinutes: input.durationMinutes,
      location: input.location,
      notes: input.notes,
      maxMarks: input.maxMarks,
      gradeBoundaries:
        input.gradeBoundaries === undefined ? undefined : ((input.gradeBoundaries ?? []) as Prisma.InputJsonValue),
      papers: paperIds ? { set: paperIds.map((id) => ({ id })) } : undefined,
      topics: input.topicIds ? { set: input.topicIds.map((id) => ({ id })) } : undefined,
    },
    include: testInclude,
  });
  return view(t);
}

/**
 * Adds or changes a test's result: a total entered directly, or "add it up
 * from the linked question logs". Setting a result marks the test completed.
 */
export async function setTestResult(userId: string, input: z.output<typeof testResultSchema>) {
  const existing = await db.test.findFirst({ where: { id: input.id, userId } });
  if (!existing) throw new ApiError(404, "Test not found");
  const fromQuestions = input.fromQuestions ?? false;
  const maxMarks = input.maxMarks !== undefined ? input.maxMarks : existing.maxMarks;
  if (!fromQuestions && input.score !== null && input.score !== undefined) {
    if (!maxMarks) throw new ApiError(400, "Validation failed", { maxMarks: "Enter the maximum marks" });
    if (input.score > maxMarks) throw new ApiError(400, "Validation failed", { score: "Score cannot be higher than the maximum marks" });
  }
  const clearing = !fromQuestions && (input.score === null || input.score === undefined);
  const t = await db.test.update({
    where: { id: existing.id },
    data: {
      scoreFromQuestions: fromQuestions,
      score: fromQuestions ? null : (input.score ?? null),
      maxMarks: maxMarks ?? null,
      grade: input.grade !== undefined ? input.grade : existing.grade,
      resultAt: clearing ? null : (existing.resultAt ?? new Date()),
    },
    include: testInclude,
  });
  return view(t);
}

/** Deletes a test. Its question logs stay (unlinked); its files are kept too. */
export async function deleteTest(userId: string, id: string) {
  const existing = await db.test.findFirst({ where: { id, userId } });
  if (!existing) throw new ApiError(404, "Test not found");
  await db.test.delete({ where: { id } });
  return { deleted: id };
}

/** Completed tests over time per subject, with each subject's target. */
export async function testProgress(userId: string, subjectId?: string | null) {
  const tests = await listTests(userId, { status: "completed", subjectId: subjectId ?? undefined });
  const bySubject = new Map<string, { subjectId: string; name: string; colour: string | null; targetPercent: number | null; targetGrade: string | null; points: { testId: string; title: string; date: string; percent: number; grade: string | null }[] }>();
  for (const t of [...tests].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())) {
    if (t.totals.percent === null) continue;
    const entry =
      bySubject.get(t.subjectId) ??
      { subjectId: t.subjectId, name: t.subject.name, colour: t.subject.colour, targetPercent: t.subject.targetPercent, targetGrade: t.subject.targetGrade, points: [] };
    entry.points.push({ testId: t.id, title: t.title, date: t.startsAt.toISOString(), percent: Math.round(t.totals.percent * 10) / 10, grade: t.totals.grade });
    bySubject.set(t.subjectId, entry);
  }
  return [...bySubject.values()];
}
