import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import { buildAttemptOrder, displayedToOriginal, markMcq, type OrderEntry } from "@/lib/quiz";
import type {
  answerSchema,
  attemptStartSchema,
  extractedSaveSchema,
  generationContextSchema,
  practiceSchema,
  quizCreateSchema,
  quizQuestionCreateSchema,
  quizQuestionListSchema,
  quizQuestionUpdateSchema,
} from "@/lib/schemas/quiz";
import { questionSchema } from "@/lib/validation";
import { ApiError } from "../api";
import { createQuestion, loadStats } from "../data";
import { db } from "../db";
import { getTaskRow, taskLabel } from "./tasks";
import { FIGURES_GUIDE } from "@/lib/quiz-figures";

type Origin = "GENERATED" | "EXTRACTED" | "USER";
type QuestionInput = z.output<typeof quizQuestionCreateSchema>;

const questionInclude = {
  subject: { select: { id: true, name: true } },
  topic: { select: { id: true, number: true, name: true } },
  sourceFile: { select: { id: true, name: true } },
  _count: { select: { answers: true } },
} satisfies Prisma.QuizQuestionInclude;

// ---------- Question bank ----------

async function assertQuestionRefs(userId: string, q: { subjectId: string; topicId: string; imageFileId?: string | null }) {
  const topic = await db.topic.findFirst({ where: { id: q.topicId, subjectId: q.subjectId, subject: { userId } } });
  if (!topic) throw new ApiError(400, "Validation failed", { topicId: "Topic must belong to the subject" });
  if (q.imageFileId) {
    const f = await db.file.findFirst({ where: { id: q.imageFileId, userId, status: "READY", mimeType: { startsWith: "image/" } } });
    if (!f) throw new ApiError(400, "Validation failed", { imageFileId: "Must be one of your uploaded images" });
  }
}

function questionData(q: QuestionInput) {
  const mcq = q.type === "MCQ";
  return {
    subjectId: q.subjectId,
    topicId: q.topicId,
    type: q.type,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: mcq ? q.options : [],
    correctIndex: mcq ? (q.correctIndex ?? null) : null,
    explanation: q.explanation ?? null,
    marks: mcq ? q.marks : q.marks,
    markScheme: q.markScheme ?? null,
    modelAnswer: q.modelAnswer ?? null,
    imageFileId: q.imageFileId ?? null,
  };
}

export async function listQuizQuestions(userId: string, f: z.output<typeof quizQuestionListSchema>) {
  return db.quizQuestion.findMany({
    where: {
      userId,
      archivedAt: null,
      ...(f.subjectId ? { subjectId: f.subjectId } : {}),
      ...(f.topicId ? { topicId: f.topicId } : {}),
      ...(f.type ? { type: f.type } : {}),
      ...(f.origin ? { origin: f.origin } : {}),
    },
    include: questionInclude,
    orderBy: { createdAt: "desc" },
    take: f.limit ?? 200,
  });
}

export async function getQuizQuestion(userId: string, id: string) {
  const q = await db.quizQuestion.findFirst({ where: { id, userId }, include: questionInclude });
  if (!q) throw new ApiError(404, "Question not found");
  return q;
}

export async function createQuizQuestion(userId: string, input: QuestionInput, origin: Origin = "USER") {
  await assertQuestionRefs(userId, input);
  return db.quizQuestion.create({ data: { userId, origin, ...questionData(input) }, include: questionInclude });
}

/** Any question can be edited; edits to generated or extracted ones are recorded. */
export async function updateQuizQuestion(userId: string, input: z.output<typeof quizQuestionUpdateSchema>) {
  const current = await getQuizQuestion(userId, input.id);
  const merged = {
    subjectId: input.subjectId ?? current.subjectId,
    topicId: input.topicId ?? current.topicId,
    type: input.type ?? current.type,
    difficulty: input.difficulty ?? current.difficulty,
    prompt: input.prompt ?? current.prompt,
    options: input.options ?? current.options,
    correctIndex: input.correctIndex !== undefined ? input.correctIndex : current.correctIndex,
    explanation: input.explanation !== undefined ? input.explanation : current.explanation,
    marks: input.marks ?? current.marks,
    markScheme: input.markScheme !== undefined ? input.markScheme : current.markScheme,
    modelAnswer: input.modelAnswer !== undefined ? input.modelAnswer : current.modelAnswer,
    imageFileId: input.imageFileId !== undefined ? input.imageFileId : current.imageFileId,
  };
  if (merged.type === "MCQ" && (merged.options.length < 2 || merged.correctIndex === null || merged.correctIndex >= merged.options.length)) {
    throw new ApiError(400, "Validation failed", { correctIndex: "A multiple choice question needs options and a right answer" });
  }
  await assertQuestionRefs(userId, merged);
  return db.quizQuestion.update({
    where: { id: current.id },
    data: { ...questionData(merged as QuestionInput), editedAt: current.origin === "USER" ? null : new Date() },
    include: questionInclude,
  });
}

/** Deletes a question; one that has been answered is archived so past attempts keep it. */
export async function deleteQuizQuestion(userId: string, id: string) {
  const q = await getQuizQuestion(userId, id);
  if (q._count.answers > 0) {
    await db.quizQuestion.update({ where: { id }, data: { archivedAt: new Date() } });
    return { archived: id };
  }
  await db.quizQuestion.delete({ where: { id } });
  return { deleted: id };
}

// ---------- Quizzes ----------

const quizInclude = {
  subject: { select: { id: true, name: true } },
  items: { orderBy: { position: "asc" }, include: { question: { include: questionInclude } } },
  attempts: { orderBy: { startedAt: "desc" }, select: { id: true, status: true, score: true, maxScore: true, startedAt: true, submittedAt: true } },
} satisfies Prisma.QuizInclude;

export async function listQuizzes(userId: string) {
  const quizzes = await db.quiz.findMany({
    where: { userId },
    include: { subject: { select: { id: true, name: true } }, _count: { select: { items: true } }, attempts: { orderBy: { startedAt: "desc" }, take: 1, select: { id: true, status: true, score: true, maxScore: true, submittedAt: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return quizzes;
}

export async function getQuiz(userId: string, id: string) {
  const q = await db.quiz.findFirst({ where: { id, userId }, include: quizInclude });
  if (!q) throw new ApiError(404, "Quiz not found");
  return q;
}

async function makeQuiz(userId: string, data: { title: string; subjectId?: string | null; timeLimitMinutes?: number | null; shuffleQuestions?: boolean; shuffleOptions?: boolean; origin: string }, questionIds: string[]) {
  if (!questionIds.length) throw new ApiError(400, "A quiz needs at least one question");
  const quiz = await db.quiz.create({
    data: {
      userId,
      title: data.title,
      subjectId: data.subjectId ?? null,
      timeLimitMinutes: data.timeLimitMinutes ?? null,
      shuffleQuestions: data.shuffleQuestions ?? true,
      shuffleOptions: data.shuffleOptions ?? true,
      origin: data.origin,
      items: { create: [...new Set(questionIds)].map((questionId, position) => ({ questionId, position })) },
    },
  });
  return getQuiz(userId, quiz.id);
}

/**
 * Saves a quiz: new questions go into the bank first (as generated by Claude
 * when an assistant calls this), existing bank questions are reused by id.
 */
export async function createQuiz(userId: string, input: z.output<typeof quizCreateSchema>, origin: Origin = "USER") {
  const existing = input.questionIds.length
    ? await db.quizQuestion.findMany({ where: { id: { in: input.questionIds }, userId }, select: { id: true } })
    : [];
  if (existing.length !== new Set(input.questionIds).size) throw new ApiError(400, "Validation failed", { questionIds: "Unknown question" });
  for (const q of input.questions) await assertQuestionRefs(userId, q);
  const created = await db.$transaction(input.questions.map((q) => db.quizQuestion.create({ data: { userId, origin, ...questionData(q) } })));
  return makeQuiz(userId, { ...input, origin: origin === "GENERATED" ? "GENERATED" : "USER" }, [...input.questionIds, ...created.map((c) => c.id)]);
}

export async function deleteQuiz(userId: string, id: string) {
  await getQuiz(userId, id);
  await db.quiz.delete({ where: { id } });
  return { deleted: id };
}

/** Quiz questions Claude took from a past paper (extraction task). */
export async function saveExtractedQuestions(userId: string, input: z.output<typeof extractedSaveSchema>) {
  const task = await getTaskRow(userId, input.taskId);
  if (task.kind !== "EXTRACT_QUESTIONS") throw new ApiError(400, "This task is not an extraction task");
  const fileIds = new Set(task.files.map((f) => f.id));
  for (const q of input.questions) {
    await assertQuestionRefs(userId, q);
    if (q.fileId && !fileIds.has(q.fileId)) throw new ApiError(400, "Validation failed", { fileId: "Not one of this task's files" });
  }
  const created = await db.$transaction(
    input.questions.map((q) =>
      db.quizQuestion.create({
        data: { userId, origin: "EXTRACTED", ...questionData(q), sourceFileId: q.fileId ?? task.files[0]?.id ?? null, sourcePage: q.page ?? null },
      }),
    ),
  );
  const quiz = input.makeQuiz
    ? await makeQuiz(userId, { title: `From ${task.files[0]?.name ?? taskLabel(task.number)}`, subjectId: input.questions[0].subjectId, origin: "GENERATED", shuffleQuestions: false }, created.map((c) => c.id))
    : null;
  await db.aiTask.update({ where: { id: task.id }, data: { status: "DONE", completedAt: new Date() } });
  return { task: taskLabel(task.number), saved: created.length, quizId: quiz?.id ?? null };
}

/**
 * What Claude needs to write a good quiz: weakest topics, every topic of the
 * subject(s), how many bank questions exist per topic, and recent wrong answers.
 */
export async function getGenerationContext(user: { id: string; timeZone: string }, input: z.output<typeof generationContextSchema>) {
  const [stats, subjects, bank, wrong] = await Promise.all([
    loadStats(user, input.subjectId ?? null),
    db.subject.findMany({
      where: { userId: user.id, ...(input.subjectId ? { id: input.subjectId } : {}) },
      select: { id: true, name: true, code: true, level: true, topics: { orderBy: { number: "asc" }, select: { id: true, number: true, name: true } } },
    }),
    db.quizQuestion.groupBy({ by: ["topicId", "type"], where: { userId: user.id, archivedAt: null }, _count: true }),
    db.quizAnswer.findMany({
      where: { attempt: { userId: user.id }, correct: false },
      include: { question: { select: { prompt: true, topic: { select: { name: true } } } } },
      orderBy: { answeredAt: "desc" },
      take: 10,
    }),
  ]);
  const names = new Map(subjects.map((s) => [s.id, s.name]));
  return {
    weakestTopics: stats.weakestTopics.slice(0, input.weakest ?? 3).map((t) => ({ subject: names.get(t.subjectId), subjectId: t.subjectId, topic: `${t.number}. ${t.name}`, topicId: t.topicId, averagePercent: t.averagePercent })),
    subjects: subjects.map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      level: s.level,
      topics: s.topics.map((t) => {
        const counts = bank.filter((b) => b.topicId === t.id);
        return { number: t.number, name: t.name, bankMcq: counts.find((c) => c.type === "MCQ")?._count ?? 0, bankLong: counts.find((c) => c.type === "LONG")?._count ?? 0 };
      }),
    })),
    recentlyWrong: wrong.map((w) => ({ topic: w.question.topic.name, question: w.question.prompt.slice(0, 200) })),
    guidance:
      "Write questions at the level of the subject's syllabus. MCQs need 4 options, one right answer and an explanation. Long-answer questions need marks and a mark scheme with one point per mark. Use LaTeX for maths, and a graph or drawing where the question needs one (see formatting). Save with quiz_create.",
    formatting: FIGURES_GUIDE,
  };
}

/** A quiz of bank questions the user got wrong (or not full marks) last time. */
export async function createRetryWrongQuiz(userId: string, input: z.output<typeof practiceSchema>) {
  const answers = await db.quizAnswer.findMany({
    where: { attempt: { userId }, question: { archivedAt: null, ...(input.subjectId ? { subjectId: input.subjectId } : {}) } },
    orderBy: { answeredAt: "desc" },
    select: { questionId: true, score: true, question: { select: { marks: true } } },
  });
  const latest = new Map<string, boolean>();
  for (const a of answers) if (!latest.has(a.questionId) && a.score !== null) latest.set(a.questionId, a.score < a.question.marks);
  const ids = [...latest].filter(([, wrong]) => wrong).map(([id]) => id).slice(0, input.count);
  if (!ids.length) throw new ApiError(404, "No questions to retry: you have nothing wrong in your recent quizzes");
  return makeQuiz(userId, { title: "Retry: questions I got wrong", subjectId: input.subjectId, origin: "PRACTICE" }, ids);
}

/** A quick quiz from the bank on the weakest topics (no Claude needed). */
export async function createWeakestQuiz(user: { id: string; timeZone: string }, input: z.output<typeof practiceSchema>) {
  const stats = await loadStats(user, input.subjectId ?? null);
  let topicIds = stats.weakestTopics.slice(0, 3).map((t) => t.topicId);
  if (!topicIds.length) topicIds = stats.topics.filter((t) => t.averagePercent !== null).sort((a, b) => (a.averagePercent ?? 0) - (b.averagePercent ?? 0)).slice(0, 3).map((t) => t.topicId);
  const pool = await db.quizQuestion.findMany({
    where: { userId: user.id, archivedAt: null, ...(topicIds.length ? { topicId: { in: topicIds } } : {}), ...(input.subjectId ? { subjectId: input.subjectId } : {}) },
    select: { id: true },
  });
  if (!pool.length) throw new ApiError(404, "Your question bank has no questions on your weakest topics yet. Ask Claude to make a quiz first.");
  const ids = pool.map((p) => p.id).sort(() => Math.random() - 0.5).slice(0, input.count);
  return makeQuiz(user.id, { title: "Quick quiz: weakest topics", subjectId: input.subjectId, origin: "PRACTICE" }, ids);
}

// ---------- Attempts ----------

const attemptInclude = {
  quiz: { select: { id: true, title: true, timeLimitMinutes: true, subjectId: true } },
  answers: true,
} satisfies Prisma.QuizAttemptInclude;

/** An attempt as the person taking it sees it: questions in attempt order, answers revealed once answered. */
async function attemptView(userId: string, id: string) {
  const a = await db.quizAttempt.findFirst({ where: { id, userId }, include: attemptInclude });
  if (!a) throw new ApiError(404, "Attempt not found");
  const order = a.order as unknown as OrderEntry[];
  const questions = await db.quizQuestion.findMany({ where: { id: { in: order.map((o) => o.questionId) } }, include: { topic: { select: { number: true, name: true } } } });
  const byId = new Map(questions.map((q) => [q.id, q]));
  const answers = new Map(a.answers.map((x) => [x.questionId, x]));
  const finished = a.status !== "IN_PROGRESS";
  return {
    id: a.id,
    status: a.status,
    quiz: a.quiz,
    startedAt: a.startedAt,
    deadlineAt: a.deadlineAt,
    submittedAt: a.submittedAt,
    score: a.score,
    maxScore: a.maxScore,
    taskId: a.taskId,
    questions: order.flatMap((o, i) => {
      const q = byId.get(o.questionId);
      if (!q) return [];
      const ans = answers.get(q.id);
      const reveal = !!ans && (q.type === "MCQ" || finished);
      return [
        {
          position: i + 1,
          id: q.id,
          type: q.type,
          prompt: q.prompt,
          marks: q.marks,
          imageFileId: q.imageFileId,
          topic: q.topic,
          options: o.options.map((orig) => q.options[orig]),
          answer: ans
            ? {
                choice: ans.choiceIndex !== null ? o.options.indexOf(ans.choiceIndex) : null,
                text: ans.text,
                fileId: ans.fileId,
                correct: ans.correct,
                score: ans.score,
                feedback: ans.feedback,
              }
            : null,
          correctChoice: reveal && q.correctIndex !== null ? o.options.indexOf(q.correctIndex) : null,
          explanation: reveal ? q.explanation : null,
          markScheme: finished ? q.markScheme : null,
          modelAnswer: finished ? q.modelAnswer : null,
        },
      ];
    }),
  };
}

export async function getAttempt(userId: string, id: string) {
  return attemptView(userId, id);
}

export async function listAttempts(userId: string, quizId?: string) {
  return db.quizAttempt.findMany({
    where: { userId, ...(quizId ? { quizId } : {}) },
    include: { quiz: { select: { id: true, title: true } } },
    orderBy: { startedAt: "desc" },
    take: 50,
  });
}

/** Starts an attempt with its own shuffled order. Replaying the same clientId returns it. */
export async function startAttempt(userId: string, input: z.output<typeof attemptStartSchema>) {
  if (input.clientId) {
    const existing = await db.quizAttempt.findUnique({ where: { userId_clientId: { userId, clientId: input.clientId } } });
    if (existing) return attemptView(userId, existing.id);
  }
  const quiz = await getQuiz(userId, input.quizId);
  const questions = quiz.items.filter((i) => !i.question.archivedAt).map((i) => ({ id: i.questionId, optionCount: i.question.options.length }));
  if (!questions.length) throw new ApiError(400, "This quiz has no questions");
  const order = buildAttemptOrder(questions, { shuffleQuestions: quiz.shuffleQuestions, shuffleOptions: quiz.shuffleOptions, seed: Math.floor(Math.random() * 2 ** 31) });
  const now = new Date();
  const a = await db.quizAttempt.create({
    data: {
      userId,
      quizId: quiz.id,
      order: order as unknown as Prisma.InputJsonValue,
      startedAt: now,
      deadlineAt: quiz.timeLimitMinutes ? new Date(now.getTime() + quiz.timeLimitMinutes * 60_000) : null,
      maxScore: quiz.items.reduce((s, i) => s + i.question.marks, 0),
      clientId: input.clientId ?? null,
    },
  });
  return attemptView(userId, a.id);
}

/**
 * Saves one answer. Multiple choice is marked at once (the result and
 * explanation come back); long answers wait for Claude. Answering again
 * replaces the previous answer until the attempt is submitted.
 */
export async function answerQuestion(userId: string, input: z.output<typeof answerSchema>) {
  const a = await db.quizAttempt.findFirst({ where: { id: input.attemptId, userId } });
  if (!a) throw new ApiError(404, "Attempt not found");
  if (a.status !== "IN_PROGRESS") throw new ApiError(409, "This attempt has been submitted");
  const order = a.order as unknown as OrderEntry[];
  const entry = order.find((o) => o.questionId === input.questionId);
  if (!entry) throw new ApiError(400, "That question is not in this quiz");
  const q = await db.quizQuestion.findUniqueOrThrow({ where: { id: input.questionId } });
  let data: Prisma.QuizAnswerUncheckedCreateInput;
  if (q.type === "MCQ") {
    if (input.choice === null || input.choice === undefined) throw new ApiError(400, "Validation failed", { choice: "Choose an option" });
    let original: number;
    try {
      original = displayedToOriginal(entry, input.choice);
    } catch {
      throw new ApiError(400, "Validation failed", { choice: "No such option" });
    }
    const m = markMcq(q, original);
    data = { attemptId: a.id, questionId: q.id, choiceIndex: original, correct: m.correct, score: m.score, markedBy: "APP", clientId: input.clientId ?? null };
  } else {
    if (!input.text && !input.fileId) throw new ApiError(400, "Validation failed", { text: "Write an answer or add a photo" });
    if (input.fileId) {
      const f = await db.file.findFirst({ where: { id: input.fileId, userId, status: "READY" } });
      if (!f) throw new ApiError(400, "Validation failed", { fileId: "Unknown file" });
    }
    data = { attemptId: a.id, questionId: q.id, text: input.text ?? null, fileId: input.fileId ?? null, correct: null, score: null, clientId: input.clientId ?? null };
  }
  await db.quizAnswer.upsert({
    where: { attemptId_questionId: { attemptId: a.id, questionId: q.id } },
    create: data,
    update: { ...data, answeredAt: new Date() },
  });
  const view = await attemptView(userId, a.id);
  return view.questions.find((x) => x.id === q.id)!;
}

/**
 * Finishes an attempt. Multiple choice answers become question logs (source
 * QUIZ, so they count in topic stats but can be filtered out). Long answers go
 * to the Claude inbox as one marking task.
 */
export async function submitAttempt(userId: string, id: string) {
  const a = await db.quizAttempt.findFirst({ where: { id, userId }, include: { quiz: true, answers: { include: { question: true } } } });
  if (!a) throw new ApiError(404, "Attempt not found");
  if (a.status !== "IN_PROGRESS") return attemptView(userId, id);
  const order = a.order as unknown as OrderEntry[];
  const position = new Map(order.map((o, i) => [o.questionId, i + 1]));
  const session = `Quiz: ${a.quiz.title}`.slice(0, 50);

  for (const ans of a.answers.filter((x) => x.question.type === "MCQ")) {
    const log = await createQuestion(
      userId,
      questionSchema.parse({
        subjectId: ans.question.subjectId,
        topicId: ans.question.topicId,
        session,
        questionNumber: String(position.get(ans.questionId) ?? 0),
        marks: ans.question.marks,
        scoreGained: ans.score ?? 0,
        mistakeType: ans.correct ? "NONE" : "KNOWLEDGE_GAP",
        notes: ans.question.prompt.slice(0, 500),
        source: "QUIZ",
        clientId: `quiz-${ans.id}`,
      }),
    );
    await db.quizAnswer.update({ where: { id: ans.id }, data: { questionLogId: log.id } });
  }

  const long = a.answers.filter((x) => x.question.type === "LONG");
  let taskId: string | null = null;
  if (long.length) {
    const task = await db.aiTask.create({
      data: {
        userId,
        kind: "MARK_QUIZ",
        subjectId: a.quiz.subjectId ?? long[0].question.subjectId,
        quizAttemptId: a.id,
        instructions: `Long answers from the quiz "${a.quiz.title}".`,
        files: { connect: long.filter((x) => x.fileId).map((x) => ({ id: x.fileId! })) },
      },
    });
    taskId = task.id;
  }
  const score = a.answers.reduce((s, x) => s + (x.score ?? 0), 0);
  await db.quizAttempt.update({
    where: { id },
    data: { status: long.length ? "AWAITING_MARKING" : "MARKED", submittedAt: new Date(), score, taskId },
  });
  return attemptView(userId, id);
}
