import { z } from "zod";
import { TEST_KINDS } from "../grades";
import { dateTime, id, optionalDateTime, optionalText, qBool, qInt, subjectRef, topicRef } from "./common";

export const BLOCK_STATUSES = ["PLANNED", "DONE", "PARTLY_DONE", "SKIPPED"] as const;

export const rangeSchema = z.object({
  from: dateTime("from"),
  to: dateTime("to"),
  includeProposed: qBool.optional().describe("Include blocks Claude proposed that are not accepted yet (default true)"),
});

const blockFields = {
  subjectId: subjectRef,
  topicId: topicRef.nullish(),
  testId: z.string().nullish().describe("The test this block prepares for"),
  startsAt: dateTime("startsAt"),
  durationMinutes: z.number().int().min(5).max(720),
  notes: optionalText(1000),
};

export const blockCreateSchema = z.object({
  ...blockFields,
  repeatWeeks: z
    .number()
    .int()
    .min(1)
    .max(52)
    .optional()
    .describe("Repeat weekly: total number of weeks including the first (e.g. 10 = this week and the next 9)"),
});

export const blockUpdateSchema = z.object({
  id: id("Study block"),
  subjectId: subjectRef.optional(),
  topicId: topicRef.nullish(),
  testId: z.string().nullish(),
  startsAt: optionalDateTime("startsAt"),
  durationMinutes: z.number().int().min(5).max(720).optional(),
  notes: optionalText(1000).optional(),
  status: z.enum(BLOCK_STATUSES).nullish().describe("Set the status by hand. DONE logs any planned time not yet studied; null goes back to working it out from sessions"),
  scope: z.enum(["one", "following"]).default("one").describe("For weekly repeats: this block only, or this and later ones"),
});

export const blockDeleteSchema = z.object({
  id: id("Study block"),
  scope: z.enum(["one", "following"]).default("one"),
});

export const availabilitySchema = z.object({
  windows: z
    .array(
      z
        .object({
          weekday: z.number().int().min(0).max(6).describe("0 = Sunday … 6 = Saturday"),
          start: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM"),
          end: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM"),
        })
        .refine((w) => w.end > w.start, { path: ["end"], message: "End must be after start" }),
    )
    .max(50),
});

export const planContextSchema = z.object({
  testId: z.string().optional().describe("Plan for this test; default: all upcoming tests"),
  days: qInt(1, 120).optional().describe("How far ahead to plan; default 28"),
});

export const planProposeSchema = z.object({
  title: z.string().trim().min(1).max(200),
  testId: z.string().optional(),
  rationale: optionalText(4000).describe("Why the plan looks like this; shown to the user"),
  blocks: z
    .array(
      z.object({
        subjectId: subjectRef,
        topicId: topicRef.nullish(),
        startsAt: dateTime("startsAt").describe("Start time with offset, in the user's time zone"),
        durationMinutes: z.number().int().min(10).max(240),
        notes: optionalText(1000).describe("What to do in this block"),
      }),
    )
    .min(1)
    .max(200),
});

export const planDecideSchema = z.object({
  id: id("Plan"),
  blockIds: z.array(z.string()).optional().describe("Accept only these blocks; the rest are dropped. Default: all"),
});

export const planListSchema = z.object({
  status: z.enum(["DRAFT", "ACCEPTED", "REJECTED"]).optional(),
});

const boundary = z.object({ grade: z.string().trim().min(1).max(10), minMarks: z.number().int().min(0).max(10000) });

const testFields = {
  subjectId: subjectRef,
  title: z.string().trim().min(1).max(200),
  kind: z.enum(TEST_KINDS).describe("SCHOOL_TEST, MOCK, EXAM (real exam) or PAST_PAPER (self-set)"),
  startsAt: dateTime("startsAt"),
  durationMinutes: z.number().int().min(1).max(600).nullish(),
  location: optionalText(200),
  notes: optionalText(4000),
  paperIds: z.array(z.string()).optional().describe("Paper ids or codes (e.g. \"P1\") covered by the test"),
  topicIds: z.array(z.union([z.string(), z.number().int()]).transform(String)).optional().describe("Topic ids, numbers or names covered"),
  maxMarks: z.number().int().min(1).max(10000).nullish(),
  gradeBoundaries: z.array(boundary).max(20).nullish().describe('e.g. [{"grade":"A","minMarks":60},{"grade":"B","minMarks":50}]'),
};

export const testCreateSchema = z.object({ ...testFields, kind: testFields.kind.default("SCHOOL_TEST") });

export const testUpdateSchema = z.object(testFields).partial().extend({ id: id("Test") });

export const testResultSchema = z
  .object({
    id: id("Test"),
    fromQuestions: z.boolean().optional().describe("true: add the total up from the question logs linked to this test"),
    score: z.number().int().min(0).max(10000).nullish(),
    maxMarks: z.number().int().min(1).max(10000).nullish(),
    grade: optionalText(10).describe("Set only to override the grade from the boundaries"),
  })
  .refine((v) => v.fromQuestions || v.score === null || v.score === undefined || v.maxMarks === undefined || v.maxMarks === null || v.score <= v.maxMarks, {
    path: ["score"],
    message: "Score cannot be higher than the maximum marks",
  });

export const testListSchema = z.object({
  status: z.enum(["upcoming", "completed", "all"]).default("all"),
  subjectId: subjectRef.optional(),
  limit: qInt(1, 500).optional(),
});
