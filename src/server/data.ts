import "server-only";
// Every read and write of study data goes through these functions, and every
// one takes the signed-in user's id. That keeps users' data apart in one place
// for the API routes, the pages and the MCP tools alike.
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import { PREFIX } from "@/lib/bracket";
import { missingTopics } from "@/lib/bracket-topics";
import type { QuestionSourceValue } from "@/lib/constants";
import { computeInsights } from "@/lib/insights";
import { pageOf } from "@/lib/paging";
import { checkQuestionRelations } from "@/lib/question-rules";
import { computeStats } from "@/lib/stats";
import type { CatalogSubject } from "@/lib/types";
import type {
  paperSchema,
  paperUpdateSchema,
  QuestionInput,
  SubjectInput,
  topicSchema,
  topicUpdateSchema,
} from "@/lib/validation";
import { ApiError } from "./api";
import { db } from "./db";
import { savedTopicLists } from "./services/bracket";
import { isUniqueViolation } from "./services/common";

// ---------- Subjects ----------

export function listSubjects(userId: string) {
  return db.subject.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: { _count: { select: { topics: true, papers: true, questions: true } } },
  });
}

export async function getSubject(userId: string, id: string) {
  const subject = await db.subject.findFirst({ where: { id, userId } });
  if (!subject) throw new ApiError(404, "Subject not found");
  return subject;
}

export function createSubject(userId: string, data: SubjectInput) {
  return db.subject.create({ data: { ...data, userId } });
}

export async function updateSubject(userId: string, id: string, data: SubjectInput) {
  await getSubject(userId, id);
  return db.subject.update({ where: { id }, data });
}

/** Refuses (409) when the subject has questions, unless deleteQuestions is true. */
export async function deleteSubject(userId: string, id: string, deleteQuestions: boolean) {
  await getSubject(userId, id);
  const count = await db.questionLog.count({ where: { subjectId: id } });
  if (count > 0 && !deleteQuestions) {
    throw new ApiError(409, `This subject has ${count} logged question(s). Confirm to delete them too.`);
  }
  await db.$transaction([
    db.questionLog.deleteMany({ where: { subjectId: id } }),
    db.subject.delete({ where: { id } }), // topics and papers cascade
  ]);
  return { deletedQuestions: count };
}

// ---------- Topics ----------

export async function listTopics(userId: string, subjectId: string) {
  await getSubject(userId, subjectId);
  return db.topic.findMany({
    where: { subjectId },
    orderBy: { number: "asc" },
    include: { _count: { select: { questions: true } } },
  });
}

export async function getTopic(userId: string, id: string) {
  const topic = await db.topic.findFirst({
    where: { id, subject: { userId } },
    include: { subject: { select: { id: true, name: true } } },
  });
  if (!topic) throw new ApiError(404, "Topic not found");
  return topic;
}

export async function createTopic(userId: string, data: z.output<typeof topicSchema>) {
  const subject = await db.subject.findFirst({ where: { id: data.subjectId, userId } });
  if (!subject) throw new ApiError(400, "Validation failed", { subjectId: "Subject not found" });
  return db.topic.create({ data });
}

/** Adds the topics Bracket has for the subject's syllabus code that it does not have yet, after its own. */
export async function addBracketTopics(userId: string, subjectId: string) {
  const subject = await db.subject.findFirst({
    where: { id: subjectId, userId },
    select: { code: true, topics: { select: { id: true, name: true, number: true } } },
  });
  if (!subject) throw new ApiError(404, "Subject not found");
  const last = Math.max(0, ...subject.topics.map((t) => t.number));
  const missing = missingTopics(subject.code, subject.topics, await savedTopicLists(userId));
  try {
    const { count } = await db.topic.createMany({
      data: missing.map((t, i) => ({ subjectId, number: last + i + 1, name: t.name, level: t.level })),
    });
    return { added: count };
  } catch (err) {
    // Topic numbers are unique, so two of these at once cannot both succeed.
    if (isUniqueViolation(err)) throw new ApiError(409, "The topics just changed. Try again.");
    throw err;
  }
}

// A topic's subject cannot be changed: its questions would end up in the wrong subject.
export async function updateTopic(userId: string, id: string, data: z.output<typeof topicUpdateSchema>) {
  await getTopic(userId, id);
  return db.topic.update({ where: { id }, data });
}

export async function deleteTopic(userId: string, id: string, deleteQuestions: boolean) {
  await getTopic(userId, id);
  const count = await db.questionLog.count({ where: { topicId: id } });
  if (count > 0 && !deleteQuestions) {
    throw new ApiError(409, `This topic has ${count} logged question(s). Confirm to delete them too.`);
  }
  await keepDeleted(userId, { topicId: id });
  await db.$transaction([db.questionLog.deleteMany({ where: { topicId: id } }), db.topic.delete({ where: { id } })]);
  return { deletedQuestions: count };
}

/**
 * Renumbers a subject's topics 1..n in the given order. Numbers are unique per
 * subject, so topics first move to temporary negative numbers, all in one transaction.
 */
export async function reorderTopics(userId: string, subjectId: string, topicIds: string[]) {
  await getSubject(userId, subjectId);
  const topics = await db.topic.findMany({ where: { subjectId }, select: { id: true } });
  const known = new Set(topics.map((t) => t.id));
  if (topicIds.length !== known.size || new Set(topicIds).size !== topicIds.length || !topicIds.every((id) => known.has(id))) {
    throw new ApiError(400, "topicIds must list every topic of the subject exactly once");
  }
  await db.$transaction([
    ...topicIds.map((id, i) => db.topic.update({ where: { id }, data: { number: -(i + 1) } })),
    ...topicIds.map((id, i) => db.topic.update({ where: { id }, data: { number: i + 1 } })),
  ]);
}

// ---------- Papers ----------

export function listPapers(userId: string, subjectId?: string | null) {
  return db.paper.findMany({
    where: { subject: { userId }, ...(subjectId ? { subjectId } : {}) },
    orderBy: [{ subjectId: "asc" }, { code: "asc" }],
    include: { _count: { select: { questions: true } } },
  });
}

export async function getPaper(userId: string, id: string) {
  const paper = await db.paper.findFirst({ where: { id, subject: { userId } } });
  if (!paper) throw new ApiError(404, "Paper not found");
  return paper;
}

export async function createPaper(userId: string, data: z.output<typeof paperSchema>) {
  const subject = await db.subject.findFirst({ where: { id: data.subjectId, userId } });
  if (!subject) throw new ApiError(400, "Validation failed", { subjectId: "Subject not found" });
  return db.paper.create({ data });
}

export async function updatePaper(userId: string, id: string, data: z.output<typeof paperUpdateSchema>) {
  await getPaper(userId, id);
  return db.paper.update({ where: { id }, data });
}

// Questions keep their data; their paper is cleared (ON DELETE SET NULL).
export async function deletePaper(userId: string, id: string) {
  await getPaper(userId, id);
  await db.paper.delete({ where: { id } });
}

// ---------- Questions ----------

export const questionInclude = {
  subject: { select: { id: true, name: true, colour: true } },
  topic: { select: { id: true, number: true, name: true } },
  paper: { select: { id: true, code: true, name: true } },
} satisfies Prisma.QuestionLogInclude;

/**
 * Rule: the question's subject must belong to the user, and its topic (and
 * paper, if set) must belong to that subject. Throws a 400 with field errors.
 */
export async function assertQuestionRelations(
  userId: string,
  input: Pick<QuestionInput, "subjectId" | "topicId" | "paperId">,
) {
  const [subject, topic, paper] = await Promise.all([
    db.subject.findFirst({ where: { id: input.subjectId, userId }, select: { id: true } }),
    db.topic.findUnique({ where: { id: input.topicId }, select: { id: true, subjectId: true } }),
    input.paperId ? db.paper.findUnique({ where: { id: input.paperId }, select: { id: true, subjectId: true } }) : null,
  ]);
  const errors = checkQuestionRelations(input.subjectId, { subject, topic, paper, paperId: input.paperId });
  if (errors) throw new ApiError(400, "Validation failed", errors);
}

export interface QuestionFilters {
  subjectId?: string | null;
  topicId?: string | null;
  paperId?: string | null;
  mistakeType?: string | null;
  /** Score range as a percentage, 0-100. */
  minScore?: number | null;
  maxScore?: number | null;
  lostMarks?: boolean;
}

function questionWhere(userId: string, filters: QuestionFilters): Prisma.QuestionLogWhereInput {
  const where: Prisma.QuestionLogWhereInput = { subject: { userId } };
  if (filters.subjectId) where.subjectId = filters.subjectId;
  if (filters.topicId) where.topicId = filters.topicId;
  if (filters.paperId) where.paperId = filters.paperId;
  if (filters.mistakeType) where.mistakeType = filters.mistakeType as Prisma.EnumMistakeTypeFilter["equals"];
  if (filters.lostMarks) where.scoreGained = { lt: db.questionLog.fields.marks };
  return where;
}

// The id settles ties: questions imported together share a createdAt.
function questionOrder(sort: "newest" | "oldest") {
  const dir = sort === "newest" ? "desc" : "asc";
  return [{ createdAt: dir }, { id: dir }] satisfies Prisma.QuestionLogOrderByWithRelationInput[];
}

/**
 * The score range is a ratio of two columns, which Prisma's where cannot
 * express, so it is applied after the indexed filters. Null when any score will do.
 */
function scoreFilter(filters: QuestionFilters) {
  const min = filters.minScore ?? 0;
  const max = filters.maxScore ?? 100;
  if (min <= 0 && max >= 100) return null;
  return (q: { scoreGained: number; marks: number }) => {
    const pct = (q.scoreGained / q.marks) * 100;
    return pct >= min && pct <= max;
  };
}

export async function findQuestions(
  userId: string,
  filters: QuestionFilters,
  sort: "newest" | "oldest" = "newest",
  limit?: number,
) {
  const rows = await db.questionLog.findMany({
    where: questionWhere(userId, filters),
    include: questionInclude,
    orderBy: questionOrder(sort),
  });
  const inRange = scoreFilter(filters);
  const filtered = inRange ? rows.filter(inRange) : rows;
  return limit ? filtered.slice(0, limit) : filtered;
}

/** Marks and mistakes of every question on a topic, newest first, for its summary. */
export function topicScores(userId: string, topicId: string) {
  return db.questionLog.findMany({
    where: questionWhere(userId, { topicId }),
    select: { marks: true, scoreGained: true, mistakeType: true },
    orderBy: questionOrder("newest"),
  });
}

/** One page of the matching questions, and how many match in total. */
export async function findQuestionPage(userId: string, filters: QuestionFilters, sort: "newest" | "oldest", page: number, size: number) {
  const where = questionWhere(userId, filters);
  const orderBy = questionOrder(sort);
  const inRange = scoreFilter(filters);
  if (!inRange) {
    const total = await db.questionLog.count({ where });
    const at = pageOf(total, page, size);
    const questions = await db.questionLog.findMany({ where, include: questionInclude, orderBy, skip: at.skip, take: size });
    return { questions, total, ...at };
  }
  // Work out which questions match from their scores alone, then load only this page in full.
  const matching = (await db.questionLog.findMany({ where, select: { id: true, marks: true, scoreGained: true }, orderBy })).filter(inRange);
  const at = pageOf(matching.length, page, size);
  const ids = matching.slice(at.skip, at.skip + size).map((q) => q.id);
  const questions = await db.questionLog.findMany({ where: { ...where, id: { in: ids } }, include: questionInclude, orderBy });
  return { questions, total: matching.length, ...at };
}

export async function getQuestion(userId: string, id: string) {
  const q = await db.questionLog.findFirst({ where: { id, subject: { userId } }, include: questionInclude });
  if (!q) throw new ApiError(404, "Question not found");
  return q;
}

/** A question's test must be the user's and in the same subject. */
async function assertQuestionTest(userId: string, data: Pick<QuestionInput, "testId" | "subjectId">) {
  if (!data.testId) return;
  const test = await db.test.findFirst({ where: { id: data.testId, userId }, select: { subjectId: true } });
  if (!test) throw new ApiError(400, "Validation failed", { testId: "Test not found" });
  if (test.subjectId !== data.subjectId) throw new ApiError(400, "Validation failed", { testId: "The test is in another subject" });
}

/** Logs a question. With a clientId, replaying the same request returns the first one. */
export async function createQuestion(userId: string, data: QuestionInput) {
  if (data.clientId) {
    const existing = await db.questionLog.findFirst({ where: { clientId: data.clientId, subject: { userId } }, include: questionInclude });
    if (existing) return existing;
  }
  await assertQuestionRelations(userId, data);
  await assertQuestionTest(userId, data);
  const source = data.source ?? (data.testId ? "TEST" : "PAST_PAPER");
  return db.questionLog.create({ data: { ...data, testId: data.testId || null, source }, include: questionInclude });
}

export async function updateQuestion(userId: string, id: string, data: QuestionInput) {
  const current = await getQuestion(userId, id);
  // Forms that don't know about tests leave testId out; that keeps the link.
  const testId = data.testId === undefined ? current.testId : data.testId || null;
  await assertQuestionRelations(userId, data);
  await assertQuestionTest(userId, { ...data, testId });
  const { clientId, ...rest } = data;
  void clientId;
  const source = data.source ?? (testId ? "TEST" : current.source === "TEST" ? "PAST_PAPER" : current.source);
  return db.questionLog.update({ where: { id }, data: { ...rest, testId, source }, include: questionInclude });
}

/** Remembers questions that came from Bracket before they are deleted, so the next sync does not bring them back. */
async function keepDeleted(userId: string, where: Prisma.QuestionLogWhereInput) {
  const copied = await db.questionLog.findMany({ where: { ...where, clientId: { startsWith: PREFIX } }, select: { clientId: true } });
  if (!copied.length) return;
  await db.bracketConnection.updateMany({ where: { userId }, data: { skipped: { push: copied.map((q) => q.clientId!) } } });
}

export async function deleteQuestion(userId: string, id: string) {
  await getQuestion(userId, id);
  await keepDeleted(userId, { id });
  await db.questionLog.delete({ where: { id } });
}

// ---------- Aggregates ----------

export async function loadCatalog(userId: string): Promise<CatalogSubject[]> {
  return db.subject.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      code: true,
      level: true,
      colour: true,
      topics: { orderBy: { number: "asc" }, select: { id: true, number: true, name: true, level: true } },
      papers: { orderBy: { code: "asc" }, select: { id: true, code: true, name: true } },
    },
  });
}

export async function loadStats(
  user: { id: string; timeZone: string },
  subjectId: string | null,
  source: QuestionSourceValue | null = null,
) {
  if (subjectId) await getSubject(user.id, subjectId);
  const where = subjectId ? { subjectId } : { subject: { userId: user.id } };
  const [questions, topics, subjects] = await Promise.all([
    db.questionLog.findMany({
      where: { ...where, ...(source ? { source } : {}) },
      select: { subjectId: true, topicId: true, marks: true, scoreGained: true, mistakeType: true, createdAt: true },
    }),
    db.topic.findMany({ where, select: { id: true, subjectId: true, number: true, name: true, level: true } }),
    db.subject.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true, colour: true } }),
  ]);
  return computeStats({ questions, topics, subjects, subjectId, timeZone: user.timeZone });
}

export async function loadInsights(
  user: { id: string; timeZone: string },
  subjectId: string | null,
  source: QuestionSourceValue | null = null,
) {
  if (subjectId) await getSubject(user.id, subjectId);
  const where = subjectId ? { subjectId } : { subject: { userId: user.id } };
  const [questions, topics, papers] = await Promise.all([
    db.questionLog.findMany({
      where: { ...where, ...(source ? { source } : {}) },
      select: {
        topicId: true,
        paperId: true,
        marks: true,
        scoreGained: true,
        commandWord: true,
        mistakeType: true,
        createdAt: true,
      },
    }),
    db.topic.findMany({ where, select: { id: true, number: true, name: true } }),
    db.paper.findMany({ where, select: { id: true, code: true } }),
  ]);
  return computeInsights({ questions, topics, papers, timeZone: user.timeZone });
}

/** Changes only the given fields of a logged question (rules are checked on the result). */
export async function patchQuestion(userId: string, id: string, patch: Partial<QuestionInput>) {
  const q = await getQuestion(userId, id);
  const merged = {
    subjectId: q.subjectId,
    topicId: patch.topicId ?? q.topicId,
    paperId: patch.paperId !== undefined ? patch.paperId : q.paperId,
    session: patch.session ?? q.session,
    variant: patch.variant ?? q.variant,
    questionNumber: patch.questionNumber ?? q.questionNumber,
    subtopic: patch.subtopic !== undefined ? patch.subtopic : q.subtopic,
    marks: patch.marks ?? q.marks,
    scoreGained: patch.scoreGained ?? q.scoreGained,
    commandWord: patch.commandWord !== undefined ? patch.commandWord : q.commandWord,
    mistakeType: patch.mistakeType ?? q.mistakeType,
    notes: patch.notes !== undefined ? patch.notes : q.notes,
    testId: patch.testId !== undefined ? patch.testId : q.testId,
  };
  const { questionSchema } = await import("@/lib/validation");
  return updateQuestion(userId, id, questionSchema.parse(merged));
}
