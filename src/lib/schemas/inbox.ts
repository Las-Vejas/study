import { z } from "zod";
import { MISTAKE_TYPES } from "../constants";
import { id, optionalText, subjectRef, topicRef } from "./common";
import { refineFigures } from "@/lib/quiz-figures";

export const TASK_KINDS = ["MARK_ANSWER", "EXTRACT_QUESTIONS", "MARK_TEST", "MARK_QUIZ"] as const;
export const TASK_STATUSES = ["WAITING", "IN_PROGRESS", "NEEDS_REVIEW", "DONE", "FAILED", "CANCELLED"] as const;

export const TASK_KIND_LABELS: Record<(typeof TASK_KINDS)[number], string> = {
  MARK_ANSWER: "Mark my answer",
  EXTRACT_QUESTIONS: "Extract questions",
  MARK_TEST: "Mark a whole test",
  MARK_QUIZ: "Mark quiz answers",
};
export const TASK_STATUS_LABELS: Record<(typeof TASK_STATUSES)[number], string> = {
  WAITING: "Waiting for Claude",
  IN_PROGRESS: "Claude is working on it",
  NEEDS_REVIEW: "Ready to review",
  DONE: "Done",
  FAILED: "Claude couldn't do it",
  CANCELLED: "Cancelled",
};

/** "T-12", "t12", "12" or an id. */
export const taskRef = z.string().min(1).describe('Task number like "T-12", or its id');

export const taskCreateSchema = z.object({
  kind: z.enum(["MARK_ANSWER", "EXTRACT_QUESTIONS", "MARK_TEST"]),
  fileIds: z.array(z.string()).min(1).max(20).describe("Uploaded files: the paper and/or your answers"),
  markSchemeFileIds: z.array(z.string()).max(10).optional().describe("Uploaded mark scheme files, if any"),
  markSchemeText: optionalText(20000).describe("Mark scheme typed in, if any"),
  subjectId: subjectRef.optional(),
  testId: z.string().nullish().describe("For MARK_TEST: the test the questions belong to"),
  instructions: optionalText(4000).describe("Anything Claude should know (question numbers, which pages, etc.)"),
});

export const taskListSchema = z.object({
  status: z.enum([...TASK_STATUSES, "open"]).default("open").describe('"open" = waiting or in progress'),
});

export const taskFailSchema = z.object({
  taskId: taskRef,
  reason: z.string().trim().min(1).max(2000).describe("Why it could not be done, shown to the user"),
});

export const markingItemSchema = z.object({
  questionNumber: z.string().trim().min(1).max(20).describe('As printed, e.g. "3(b)"'),
  subjectId: subjectRef.optional().describe("Defaults to the task's subject"),
  topicId: topicRef.nullish().describe("Topic number or name in the subject's syllabus; leave out if none fits"),
  suggestedTopic: optionalText(200).describe("A new topic name when none of the existing topics fits"),
  paper: optionalText(20).describe('Paper code, e.g. "P2"'),
  session: optionalText(50).describe('Exam session, e.g. "June 2023"'),
  marks: z.number().int().min(1).max(1000).describe("Marks available"),
  score: z.number().int().min(0).max(1000).describe("Marks awarded"),
  commandWord: optionalText(50).describe('e.g. "Explain", "Calculate"'),
  mistakeType: z.enum(MISTAKE_TYPES).default("NONE"),
  feedback: z
    .string()
    .trim()
    .min(1)
    .max(8000)
    .superRefine((v, ctx) => refineFigures(v, ctx))
    .describe("What was right and wrong. Say so plainly if no mark scheme was given. Markdown, LaTeX maths and ```graph / ```svg figures are shown (see quiz_generation_context)."),
  fullMarkAnswer: optionalText(4000).describe("What a full-mark answer needed"),
  confidence: z.number().min(0).max(1).describe("0-1: how sure you are of the mark"),
  usedMarkScheme: z.boolean().describe("true only if you marked against a mark scheme the user provided"),
  fileId: z.string().nullish().describe("The file the answer is in"),
  page: z.number().int().min(1).nullish(),
  quizAnswerId: z.string().nullish().describe("MARK_QUIZ only: the quiz answer this marks"),
});

export const markingSubmitSchema = z
  .object({
    taskId: taskRef,
    summary: optionalText(4000).describe("Overall comment for the user"),
    items: z.array(markingItemSchema).min(1).max(200),
  })
  .refine((v) => v.items.every((i) => i.score <= i.marks), { path: ["items"], message: "A score cannot be higher than its marks" });

export const draftListSchema = z.object({
  status: z.enum(["PENDING_REVIEW", "ACCEPTED", "REJECTED"]).optional(),
});

export const draftItemUpdateSchema = z.object({
  itemId: id("Draft item"),
  questionNumber: z.string().trim().min(1).max(20).optional(),
  topicId: topicRef.nullish(),
  suggestedTopic: optionalText(200).optional(),
  marks: z.number().int().min(1).max(1000).optional(),
  score: z.number().int().min(0).max(1000).optional(),
  commandWord: optionalText(50).optional(),
  mistakeType: z.enum(MISTAKE_TYPES).optional(),
  feedback: z
    .string()
    .trim()
    .min(1)
    .max(8000)
    .superRefine((v, ctx) => refineFigures(v, ctx))
    .optional(),
  include: z.boolean().optional().describe("false skips this item when the draft is accepted"),
});

export const draftAcceptSchema = z.object({
  id: id("Draft"),
  createSuggestedTopics: z.boolean().default(false).describe("Create Claude's suggested topics for items that have no topic"),
});

export const draftRejectSchema = z.object({
  id: id("Draft"),
  retry: z.boolean().default(false).describe("Put the task back in the inbox for Claude to try again"),
});
