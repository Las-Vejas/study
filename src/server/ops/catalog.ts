import "server-only";
import { z } from "zod";
import { MISTAKE_LABELS, QUESTION_SOURCES } from "@/lib/constants";
import { DOCS } from "@/lib/docs-manifest";
import { id, qBool, subjectRef, topicRef } from "@/lib/schemas/common";
import { adminUserCreateSchema, adminUserUpdateSchema, paperSchema, paperUpdateSchema, questionBaseSchema, questionFiltersSchema, questionSchema, subjectSchema, subjectSetupSchema, topicReorderSchema, topicSchema, topicUpdateSchema } from "@/lib/validation";
import { mostCommonMistake, aggregate } from "@/lib/stats";
import { formatDate } from "@/lib/timezone";
import { ApiError } from "../api";
import * as data from "../data";
import { db } from "../db";
import { readDoc } from "../docs";
import * as onboarding from "../services/onboarding";
import { resolveSubject, resolveTopic } from "../refs";
import * as adminUsers from "../services/admin-users";
import * as backup from "../services/backup";
import { defineOp } from "./types";

type QuestionWithRefs = Awaited<ReturnType<typeof data.getQuestion>>;

/** A logged question in words, for assistants. */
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
    source: q.source,
    testId: q.testId,
    notes: q.notes,
    logged: formatDate(q.createdAt, timeZone),
  };
}

const source = z.enum(QUESTION_SOURCES).optional().describe("PAST_PAPER, TEST or QUIZ; leave out for all");
const subjectView = z.object({ subjectId: subjectRef.optional(), source });

export const catalogOps = [
  // ---------- Subjects ----------
  defineOp({
    name: "subject_list",
    title: "List subjects",
    description: "The user's subjects with how many topics, papers and logged questions each has. Call this first if you don't know them.",
    scope: "read",
    input: z.object({}),
    http: { method: "GET", path: "/api/subjects" },
    readOnly: true,
    uses: [data.listSubjects],
    run: (ctx) => data.listSubjects(ctx.user.id),
    toMcp: (r) =>
      (r as Awaited<ReturnType<typeof data.listSubjects>>).map((s) => ({
        id: s.id,
        name: s.name,
        code: s.code,
        level: s.level,
        target: s.targetPercent !== null ? `${s.targetGrade ?? ""} ${s.targetPercent}%`.trim() : null,
        topics: s._count.topics,
        papers: s._count.papers,
        questions: s._count.questions,
      })),
  }),
  defineOp({
    name: "subject_get",
    title: "Get a subject",
    description: "A subject with its topics (numbers and names) and papers (codes). Subjects can be named by name, code or id.",
    scope: "read",
    input: z.object({ id: subjectRef }),
    http: { method: "GET", path: "/api/subjects/:id" },
    readOnly: true,
    uses: [data.getSubject, data.listTopics, data.listPapers],
    run: async (ctx, input) => {
      const s = await resolveSubject(ctx.user.id, input.id);
      const [subject, topics, papers] = await Promise.all([data.getSubject(ctx.user.id, s.id), data.listTopics(ctx.user.id, s.id), data.listPapers(ctx.user.id, s.id)]);
      return { ...subject, topics, papers };
    },
    toMcp: (r) => {
      const s = r as Awaited<ReturnType<typeof data.getSubject>> & { topics: Awaited<ReturnType<typeof data.listTopics>>; papers: Awaited<ReturnType<typeof data.listPapers>> };
      return {
        id: s.id,
        name: s.name,
        code: s.code,
        level: s.level,
        topics: s.topics.map((t) => ({ number: t.number, name: t.name, level: t.level, questions: t._count.questions })),
        papers: s.papers.map((p) => ({ code: p.code, name: p.name })),
      };
    },
  }),
  defineOp({
    name: "subject_create",
    title: "Add a subject",
    description: "Create a subject (name, optional syllabus code, level, colour, target grade and percentage).",
    scope: "write",
    input: subjectSchema,
    http: { method: "POST", path: "/api/subjects", status: 201 },
    uses: [data.createSubject],
    run: (ctx, input) => data.createSubject(ctx.user.id, input),
  }),
  defineOp({
    name: "subject_update",
    title: "Edit a subject",
    description: "Change a subject's name, code, level, colour or target.",
    scope: "write",
    input: subjectSchema.extend({ id: id("Subject") }),
    http: { method: "PATCH", path: "/api/subjects/:id" },
    idempotent: true,
    uses: [data.updateSubject],
    run: (ctx, { id: subjectId, ...rest }) => data.updateSubject(ctx.user.id, subjectId, rest),
  }),
  defineOp({
    name: "subject_delete",
    title: "Delete a subject",
    description: "Delete a subject with its topics, papers, tests, blocks and sessions. Refused (409) while it has logged questions unless deleteQuestions is true. Confirm with the user first.",
    scope: "write",
    input: z.object({ id: id("Subject"), deleteQuestions: qBool.optional() }),
    http: { method: "DELETE", path: "/api/subjects/:id" },
    destructive: true,
    uses: [data.deleteSubject],
    run: async (ctx, input) => ({ ok: true, ...(await data.deleteSubject(ctx.user.id, input.id, input.deleteQuestions ?? false)) }),
  }),
  defineOp({
    name: "subject_presets",
    title: "List subject presets",
    description: "Ready-made subjects (Cambridge A Level syllabuses) that subject_setup can add in one go. Most come with their topics, and Physics also with its papers.",
    scope: "read",
    input: z.object({}),
    http: { method: "GET", path: "/api/subjects/presets" },
    readOnly: true,
    uses: [onboarding.listSubjectPresets],
    run: () => onboarding.listSubjectPresets(),
  }),
  defineOp({
    name: "subject_setup",
    title: "Set up subjects",
    description: "Adds several subjects at once: preset keys from subject_presets and/or typed-in subjects. Names the user already has are skipped. This is what the welcome picker calls; it also stops the picker showing again.",
    scope: "write",
    input: subjectSetupSchema,
    http: { method: "POST", path: "/api/subjects/setup" },
    idempotent: true,
    uses: [onboarding.setupSubjects],
    run: (ctx, input) => onboarding.setupSubjects(ctx.user.id, input),
  }),
  defineOp({
    name: "subject_catalog",
    title: "Subjects with topics and papers",
    description: "Every subject with all its topics and papers in one call.",
    scope: "read",
    input: z.object({}),
    http: { method: "GET", path: "/api/catalog" },
    readOnly: true,
    uses: [data.loadCatalog],
    run: (ctx) => data.loadCatalog(ctx.user.id),
  }),

  // ---------- Topics and papers ----------
  defineOp({
    name: "topic_list",
    title: "List topics",
    description: "A subject's topics in syllabus order, with question counts.",
    scope: "read",
    input: z.object({ subjectId: subjectRef }),
    http: { method: "GET", path: "/api/topics" },
    readOnly: true,
    uses: [data.listTopics],
    run: (ctx, input) => data.listTopics(ctx.user.id, input.subjectId),
  }),
  defineOp({
    name: "topic_get",
    title: "Topic detail",
    description: "One topic with its average score, most common mistake and most recent logged questions. Name it by number or name with its subject.",
    scope: "read",
    input: z.object({ id: topicRef.describe("Topic id, or its number or name together with subjectId"), subjectId: subjectRef.optional() }),
    http: { method: "GET", path: "/api/topics/:id" },
    readOnly: true,
    uses: [data.getTopic],
    run: async (ctx, input) => {
      const topicId = input.subjectId ? (await resolveTopic(input.subjectId, input.id)).id : input.id;
      const topic = await data.getTopic(ctx.user.id, topicId);
      const qs = await data.findQuestions(ctx.user.id, { topicId: topic.id });
      const a = aggregate(qs);
      const m = mostCommonMistake(qs);
      return {
        ...topic,
        averagePercent: a.averagePercent,
        questions: a.questions,
        mostCommonMistake: m ? { type: MISTAKE_LABELS[m.type], count: m.count } : null,
        recent: qs.slice(0, 10).map((q) => describeQuestion(q, ctx.user.timeZone)),
      };
    },
  }),
  defineOp({
    name: "topic_create",
    title: "Add a topic",
    description: "Add a topic to a subject. number defaults to the next free number.",
    scope: "write",
    input: topicSchema.extend({ number: topicSchema.shape.number.optional() }),
    http: { method: "POST", path: "/api/topics", status: 201 },
    uses: [data.createTopic],
    run: async (ctx, input) => {
      const last = await db.topic.findFirst({ where: { subjectId: input.subjectId, subject: { userId: ctx.user.id } }, orderBy: { number: "desc" } });
      return data.createTopic(ctx.user.id, { ...input, number: input.number ?? (last?.number ?? 0) + 1 });
    },
  }),
  defineOp({
    name: "topic_add_bracket",
    title: "Add Bracket's topics",
    description: "Add every topic that Bracket (past papers) has for the subject's syllabus code and the subject does not have yet. Nothing is changed or removed. Needs no Bracket account. Adds none when Bracket does not have the syllabus.",
    scope: "write",
    input: z.object({ subjectId: subjectRef }),
    http: { method: "POST", path: "/api/topics/bracket" },
    idempotent: true,
    uses: [data.addBracketTopics],
    run: (ctx, input) => data.addBracketTopics(ctx.user.id, input.subjectId),
  }),
  defineOp({
    name: "topic_update",
    title: "Edit a topic",
    description: "Rename or renumber a topic. Its subject cannot change.",
    scope: "write",
    input: topicUpdateSchema.extend({ id: id("Topic") }),
    http: { method: "PATCH", path: "/api/topics/:id" },
    idempotent: true,
    uses: [data.updateTopic],
    run: (ctx, { id: topicId, ...rest }) => data.updateTopic(ctx.user.id, topicId, rest),
  }),
  defineOp({
    name: "topic_delete",
    title: "Delete a topic",
    description: "Delete a topic. Refused (409) while it has logged questions unless deleteQuestions is true. Confirm with the user first.",
    scope: "write",
    input: z.object({ id: id("Topic"), deleteQuestions: qBool.optional() }),
    http: { method: "DELETE", path: "/api/topics/:id" },
    destructive: true,
    uses: [data.deleteTopic],
    run: async (ctx, input) => ({ ok: true, ...(await data.deleteTopic(ctx.user.id, input.id, input.deleteQuestions ?? false)) }),
  }),
  defineOp({
    name: "topic_reorder",
    title: "Reorder topics",
    description: "Renumber a subject's topics 1..n in the given order (every topic id exactly once).",
    scope: "write",
    input: topicReorderSchema,
    http: { method: "POST", path: "/api/topics/reorder" },
    idempotent: true,
    uses: [data.reorderTopics],
    run: async (ctx, input) => (await data.reorderTopics(ctx.user.id, input.subjectId, input.topicIds), { ok: true }),
  }),
  defineOp({
    name: "paper_list",
    title: "List papers",
    description: "Papers (e.g. P1, P2), optionally for one subject.",
    scope: "read",
    input: z.object({ subjectId: subjectRef.optional() }),
    http: { method: "GET", path: "/api/papers" },
    readOnly: true,
    uses: [data.listPapers],
    run: (ctx, input) => data.listPapers(ctx.user.id, input.subjectId ?? null),
  }),
  defineOp({
    name: "paper_get",
    title: "Get a paper",
    description: "One paper.",
    scope: "read",
    input: z.object({ id: id("Paper") }),
    http: { method: "GET", path: "/api/papers/:id" },
    readOnly: true,
    uses: [data.getPaper],
    run: (ctx, input) => data.getPaper(ctx.user.id, input.id),
  }),
  defineOp({
    name: "paper_create",
    title: "Add a paper",
    description: 'Add a paper (code like "P1" and a name) to a subject.',
    scope: "write",
    input: paperSchema,
    http: { method: "POST", path: "/api/papers", status: 201 },
    uses: [data.createPaper],
    run: (ctx, input) => data.createPaper(ctx.user.id, input),
  }),
  defineOp({
    name: "paper_update",
    title: "Edit a paper",
    description: "Change a paper's code or name.",
    scope: "write",
    input: paperUpdateSchema.extend({ id: id("Paper") }),
    http: { method: "PATCH", path: "/api/papers/:id" },
    idempotent: true,
    uses: [data.updatePaper],
    run: (ctx, { id: paperId, ...rest }) => data.updatePaper(ctx.user.id, paperId, rest),
  }),
  defineOp({
    name: "paper_delete",
    title: "Delete a paper",
    description: "Delete a paper; its questions keep their data without a paper. Confirm with the user first.",
    scope: "write",
    input: z.object({ id: id("Paper") }),
    http: { method: "DELETE", path: "/api/papers/:id" },
    destructive: true,
    uses: [data.deletePaper],
    run: async (ctx, input) => (await data.deletePaper(ctx.user.id, input.id), { ok: true }),
  }),

  // ---------- Question log ----------
  defineOp({
    name: "question_list",
    title: "List logged questions",
    description: "Logged past-paper, test and quiz questions, newest first, with optional filters (subject, topic, paper, mistake, score range).",
    scope: "read",
    input: questionFiltersSchema.extend({
      subjectId: subjectRef.optional(),
      topicId: topicRef.optional(),
      limit: z.coerce.number().int().min(1).max(1000).optional(),
    }),
    http: { method: "GET", path: "/api/questions" },
    readOnly: true,
    uses: [data.findQuestions],
    run: (ctx, { sort, limit, ...filters }) => data.findQuestions(ctx.user.id, filters, sort, limit),
    toMcp: (r, ctx, input) => {
      const rows = (r as QuestionWithRefs[]).slice(0, input.limit ?? 20);
      return { count: rows.length, questions: rows.map((q) => describeQuestion(q, ctx.user.timeZone)) };
    },
  }),
  defineOp({
    name: "question_get",
    title: "Get a logged question",
    description: "One logged question.",
    scope: "read",
    input: z.object({ id: id("Question") }),
    http: { method: "GET", path: "/api/questions/:id" },
    readOnly: true,
    uses: [data.getQuestion],
    run: (ctx, input) => data.getQuestion(ctx.user.id, input.id),
    toMcp: (r, ctx) => describeQuestion(r as QuestionWithRefs, ctx.user.timeZone),
  }),
  defineOp({
    name: "question_create",
    title: "Log a question",
    description:
      'Record a past paper question and the score the user got. subjectId accepts a name or code ("Physics", "9702"), topicId a number or name, paperId a code ("P2"). The score can never be higher than the marks.',
    scope: "write",
    input: questionSchema,
    http: { method: "POST", path: "/api/questions", status: 201 },
    uses: [data.createQuestion],
    run: (ctx, input) => data.createQuestion(ctx.user.id, input),
    toMcp: (r, ctx) => ({ logged: describeQuestion(r as QuestionWithRefs, ctx.user.timeZone) }),
  }),
  defineOp({
    name: "question_replace",
    title: "Replace a logged question",
    description: "Full update: every field is sent again (used by the app's form).",
    scope: "write",
    input: questionBaseSchema.extend({ id: id("Question") }).refine((q) => q.scoreGained <= q.marks, { path: ["scoreGained"], message: "Score cannot be higher than marks" }),
    http: { method: "PUT", path: "/api/questions/:id" },
    mcp: { none: "question_update changes only the fields an assistant gives." },
    idempotent: true,
    uses: [data.updateQuestion],
    run: (ctx, { id: questionId, ...rest }) => data.updateQuestion(ctx.user.id, questionId, rest),
  }),
  defineOp({
    name: "question_update",
    title: "Update a logged question",
    description: "Change some fields of a logged question; the rest stay as they are.",
    scope: "write",
    input: questionBaseSchema.partial().omit({ subjectId: true }).extend({ id: id("Question"), topicId: topicRef.optional() }),
    http: { method: "PATCH", path: "/api/questions/:id" },
    idempotent: true,
    uses: [data.patchQuestion],
    refSubject: async (ctx, input) => (await data.getQuestion(ctx.user.id, input.id)).subjectId,
    run: (ctx, { id: questionId, ...rest }) => data.patchQuestion(ctx.user.id, questionId, rest),
    toMcp: (r, ctx) => ({ updated: describeQuestion(r as QuestionWithRefs, ctx.user.timeZone) }),
  }),
  defineOp({
    name: "question_delete",
    title: "Delete a logged question",
    description: "Permanently delete a logged question. Confirm with the user first.",
    scope: "write",
    input: z.object({ id: id("Question") }),
    http: { method: "DELETE", path: "/api/questions/:id" },
    destructive: true,
    uses: [data.deleteQuestion],
    run: async (ctx, input) => (await data.deleteQuestion(ctx.user.id, input.id), { ok: true }),
  }),

  // ---------- Stats ----------
  defineOp({
    name: "stats_questions",
    title: "Score stats",
    description:
      "Average score (marks gained / marks available), questions this week (in the user's time zone), per-topic or per-subject averages and the 5 weakest topics with at least 3 questions. source filters to past papers, tests or quizzes.",
    scope: "read",
    input: subjectView,
    http: { method: "GET", path: "/api/stats" },
    readOnly: true,
    uses: [data.loadStats],
    run: (ctx, input) => data.loadStats(ctx.user, input.subjectId ?? null, input.source ?? null),
  }),
  defineOp({
    name: "stats_insights",
    title: "Insights",
    description:
      "Weekly score trend (12 weeks), mistake breakdown, scores by command word and paper, practice streak, topics not practised for 3+ weeks and topics improving or slipping. source filters to past papers, tests or quizzes.",
    scope: "read",
    input: subjectView,
    http: { method: "GET", path: "/api/insights" },
    readOnly: true,
    uses: [data.loadInsights],
    run: (ctx, input) => data.loadInsights(ctx.user, input.subjectId ?? null, input.source ?? null),
  }),

  // ---------- Data ----------
  defineOp({
    name: "data_import_csv",
    title: "Import questions from CSV",
    description: "Import question-log rows in the export format. Bad rows are skipped and listed; exact duplicates are ignored.",
    scope: "write",
    input: z.object({ csv: z.string().min(1).max(5 * 1024 * 1024) }),
    http: { method: "POST", path: "/api/import" },
    uses: [backup.importQuestionsCsv],
    run: (ctx, input) => backup.importQuestionsCsv(ctx.user, input.csv),
  }),
  defineOp({
    name: "docs_read",
    title: "Read the docs",
    description: `Read a Study Tracker docs page. Pages: ${DOCS.map((d) => d.slug).join(", ")}. Leave out page for the list.`,
    scope: "read",
    input: z.object({ page: z.string().optional() }),
    http: { none: "The docs are public at /docs/<page>.md and /llms.txt." },
    readOnly: true,
    uses: [readDoc],
    run: async (_ctx, { page }) => {
      if (!page) return DOCS.map((d) => `${d.slug}: ${d.title}. ${d.description}`).join("\n");
      const doc = await readDoc(page);
      if (!doc) throw new ApiError(404, `No docs page "${page}". Pages: ${DOCS.map((d) => d.slug).join(", ")}`);
      return doc.markdown;
    },
  }),

  // ---------- Superadmin: users ----------
  defineOp({
    name: "admin_user_list",
    title: "List users",
    description: "Superadmin: every user with role, status and counts (never their study data).",
    scope: "admin",
    input: z.object({}),
    http: { method: "GET", path: "/api/admin/users" },
    readOnly: true,
    uses: [adminUsers.adminListUsers],
    run: () => adminUsers.adminListUsers(),
  }),
  defineOp({
    name: "admin_user_create",
    title: "Add a user",
    description: "Superadmin: add a user with a temporary password (optionally with the starting subjects).",
    scope: "admin",
    input: adminUserCreateSchema,
    http: { method: "POST", path: "/api/admin/users", status: 201 },
    uses: [adminUsers.adminCreateUser],
    run: (ctx, input) => adminUsers.adminCreateUser(ctx.user, input),
  }),
  defineOp({
    name: "admin_user_update",
    title: "Change a user",
    description: "Superadmin: rename, change role, disable/enable or reset the password. Disabling or resetting signs the user out everywhere.",
    scope: "admin",
    input: adminUserUpdateSchema.extend({ id: id("User") }),
    http: { method: "PATCH", path: "/api/admin/users/:id" },
    uses: [adminUsers.adminUpdateUser],
    run: (ctx, { id: userId, ...rest }) => adminUsers.adminUpdateUser(ctx.user, userId, rest),
  }),
  defineOp({
    name: "admin_user_delete",
    title: "Delete a user",
    description: "Superadmin: delete a user with all their data and files. Cannot be undone. Confirm first.",
    scope: "admin",
    input: z.object({ id: id("User") }),
    http: { method: "DELETE", path: "/api/admin/users/:id" },
    destructive: true,
    uses: [adminUsers.adminDeleteUser],
    run: (ctx, input) => adminUsers.adminDeleteUser(ctx.user, input.id),
  }),
  defineOp({
    name: "admin_user_sign_out",
    title: "Sign a user out everywhere",
    description: "Superadmin: end every session and revoke every token of a user.",
    scope: "admin",
    input: z.object({ id: id("User") }),
    http: { method: "POST", path: "/api/admin/users/:id/sign-out" },
    uses: [adminUsers.adminSignOutUser],
    run: (ctx, input) => adminUsers.adminSignOutUser(ctx.user, input.id),
  }),
];
