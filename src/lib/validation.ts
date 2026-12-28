import { z } from "zod";
import { MISTAKE_TYPES, QUESTION_SOURCES } from "./constants";
import { DEFAULT_SCOPES, SCOPES } from "./scopes";

// Empty strings from forms/CSV become null for optional text columns.
const optionalText = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((v) => (v ? v : null));

const requiredText = (label: string, max = 200) =>
  z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).max(max);

const id = (label: string) => z.string({ error: `${label} is required` }).min(1, `${label} is required`);

const colour = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Colour must be a hex value like #2563eb")
  .nullish()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

export const subjectSchema = z.object({
  name: requiredText("Name", 100),
  code: optionalText(50),
  level: optionalText(50),
  colour,
  targetGrade: optionalText(10).optional(),
  targetPercent: z.preprocess(
    (v) => (v === "" ? null : v),
    z.coerce.number().int("Target must be a whole number").min(0).max(100, "Target is a percentage (0-100)").nullish(),
  ),
});
export type SubjectInput = z.infer<typeof subjectSchema>;

/** First-run setup: tick presets and/or type subjects in. Both empty means "skip". */
export const subjectSetupSchema = z.object({
  presets: z.array(z.string().min(1)).max(50).default([]).describe("Preset keys from subject_presets, e.g. physics-9702"),
  subjects: z.array(subjectSchema).max(30, "Add at most 30 subjects at once").default([]).describe("Subjects to create that are not in the presets"),
});
export type SubjectSetupInput = z.output<typeof subjectSetupSchema>;

export const topicSchema = z.object({
  subjectId: id("Subject"),
  number: z.coerce
    .number({ error: "Number is required" })
    .int("Number must be a whole number")
    .min(1, "Number must be at least 1")
    .max(9999),
  name: requiredText("Name", 200),
  level: optionalText(50),
});
export type TopicInput = z.infer<typeof topicSchema>;
export const topicUpdateSchema = topicSchema.omit({ subjectId: true });

export const topicReorderSchema = z.object({
  subjectId: id("Subject"),
  topicIds: z.array(z.string().min(1)).min(1),
});

export const paperSchema = z.object({
  subjectId: id("Subject"),
  code: requiredText("Code", 20),
  name: requiredText("Name", 200),
});
export const paperUpdateSchema = paperSchema.omit({ subjectId: true });

const intField = (label: string) =>
  z.coerce
    .number({ error: `${label} is required` })
    .int(`${label} must be a whole number`)
    .min(0, `${label} cannot be negative`)
    .max(1000, `${label} is too large`);

export const questionBaseSchema = z.object({
  subjectId: id("Subject"),
  paperId: z
    .string()
    .nullish()
    .transform((v) => (v ? v : null)),
  topicId: id("Topic"),
  session: requiredText("Session", 50),
  variant: z
    .string()
    .trim()
    .max(50)
    .nullish()
    .transform((v) => v ?? ""),
  questionNumber: requiredText("Question number", 20),
  subtopic: optionalText(200),
  marks: intField("Marks").refine((m) => m >= 1, "Marks must be at least 1"),
  scoreGained: intField("Score"),
  commandWord: optionalText(50),
  mistakeType: z.enum(MISTAKE_TYPES).default("NONE"),
  notes: optionalText(2000),
  /** Test this question was part of (same subject). */
  testId: z.string().nullish(),
  source: z.enum(QUESTION_SOURCES).optional(),
  clientId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,64}$/)
    .nullish()
    .transform((v) => v ?? null),
});

/** Rule: the score gained can never be higher than the marks available. */
export const questionSchema = questionBaseSchema.refine((q) => q.scoreGained <= q.marks, {
  path: ["scoreGained"],
  message: "Score cannot be higher than marks",
});
export type QuestionInput = z.infer<typeof questionSchema>;

export const emailSchema = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .max(200)
  .pipe(z.email("Enter a valid email address"));

export const passwordSchema = z
  .string({ error: "Password is required" })
  .min(8, "Use at least 8 characters")
  .max(200, "Password is too long");

export const timeZoneSchema = z
  .string()
  .max(100)
  .refine((tz) => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, "Unknown time zone");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(200),
  /** Browser time zone, saved on first sign-in so dates follow local time. */
  timeZone: timeZoneSchema.optional().catch(undefined),
});

export const profileSchema = z.object({
  name: requiredText("Name", 100),
  email: emailSchema,
  timeZone: timeZoneSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export const tokenCreateSchema = z.object({
  name: requiredText("Name", 100),
  /** Defaults to read, write and files. admin only works for superadmins. */
  scopes: z.array(z.enum(SCOPES)).min(1, "Choose at least one permission").default([...DEFAULT_SCOPES]),
  /** Days until the token expires; empty means it never expires. */
  expiresInDays: z.coerce.number().int().min(1).max(365).nullish().catch(null),
});

export const adminUserCreateSchema = z.object({
  name: requiredText("Name", 100),
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(["USER", "SUPERADMIN"]).default("USER"),
  starterSubjects: z.boolean().default(true),
});

export const adminUserUpdateSchema = z.object({
  name: requiredText("Name", 100).optional(),
  role: z.enum(["USER", "SUPERADMIN"]).optional(),
  disabled: z.boolean().optional(),
  password: passwordSchema.optional(),
});

/** Turn a ZodError into `{ field: firstMessage }`. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const optionalPercent = z.coerce.number().min(0).max(100).optional().catch(undefined);

/** Query string for GET /api/questions. Invalid values are ignored. */
export const questionFiltersSchema = z.object({
  subjectId: z.string().min(1).optional().catch(undefined),
  topicId: z.string().min(1).optional().catch(undefined),
  paperId: z.string().min(1).optional().catch(undefined),
  mistakeType: z.enum(MISTAKE_TYPES).optional().catch(undefined),
  minScore: optionalPercent,
  maxScore: optionalPercent,
  /** Only questions that did not get full marks. */
  lostMarks: z.union([z.boolean(), z.enum(["true", "1"]).transform(() => true)]).optional().catch(undefined),
  sort: z.enum(["newest", "oldest"]).default("newest").catch("newest"),
});
