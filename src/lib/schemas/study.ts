import { z } from "zod";
import { clientId, dateTime, id, optionalDateTime, optionalText, qInt, subjectRef, topicRef } from "./common";

export const TIMER_MODES = ["POMODORO", "STOPWATCH", "COUNTDOWN"] as const;

export const settingsSchema = z.object({
  workMinutes: z.coerce.number().int().min(1).max(180).optional(),
  shortBreakMinutes: z.coerce.number().int().min(1).max(60).optional(),
  longBreakMinutes: z.coerce.number().int().min(1).max(120).optional(),
  workPeriodsBeforeLongBreak: z.coerce.number().int().min(1).max(12).optional(),
  autoStartNext: z.boolean().optional(),
  countdownMinutes: z.coerce.number().int().min(1).max(600).optional(),
  soundEnabled: z.boolean().optional(),
  dailyGoalMinutes: z.coerce.number().int().min(0).max(1440).optional(),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

const expectedVersion = z
  .number()
  .int()
  .optional()
  .describe("The timer version you last saw. If someone changed the timer since, the request fails with 409 and the current timer");
const eventAt = optionalDateTime("at").describe(
  "When it happened (for changes made offline). Defaults to now; cannot be in the future",
);

export const timerStartSchema = z.object({
  mode: z.enum(TIMER_MODES).default("POMODORO").describe("POMODORO (work/break cycles), STOPWATCH (counts up) or COUNTDOWN"),
  subjectId: subjectRef,
  topicId: topicRef.optional(),
  studyBlockId: id("Study block").optional().describe("The calendar study block this session fulfils"),
  countdownMinutes: z.number().int().min(1).max(600).optional().describe("COUNTDOWN only; defaults to the user's setting"),
  note: optionalText(500),
  at: eventAt,
});

export const timerEventSchema = z.object({
  type: z
    .enum(["pause", "resume", "skip", "next"])
    .describe("pause, resume, skip (end this phase now and start the next) or next (start the next phase while waiting)"),
  expectedVersion,
  at: eventAt,
});

export const timerTagsSchema = z.object({
  subjectId: subjectRef.optional(),
  topicId: topicRef.nullish(),
  studyBlockId: z.string().nullish(),
  note: optionalText(500).optional(),
  expectedVersion,
});

export const timerStopSchema = z.object({
  note: optionalText(500),
  discard: z.boolean().optional().describe("true throws the session away instead of saving it"),
  expectedVersion,
  at: eventAt,
  clientId,
});

export const sessionCreateSchema = z
  .object({
    subjectId: subjectRef,
    topicId: topicRef.nullish(),
    studyBlockId: z.string().nullish(),
    startedAt: dateTime("startedAt"),
    endedAt: dateTime("endedAt"),
    focusedMinutes: z.number().min(0).max(1440).optional().describe("Defaults to the whole time between start and end"),
    pomodoros: z.number().int().min(0).max(100).optional(),
    mode: z.enum(TIMER_MODES).nullish(),
    note: optionalText(500),
    clientId,
  })
  .refine((v) => new Date(v.endedAt) > new Date(v.startedAt), { path: ["endedAt"], message: "End must be after start" });

export const sessionUpdateSchema = z.object({
  id: id("Session"),
  subjectId: subjectRef.optional(),
  topicId: topicRef.nullish(),
  studyBlockId: z.string().nullish(),
  startedAt: optionalDateTime("startedAt"),
  endedAt: optionalDateTime("endedAt"),
  focusedMinutes: z.number().min(0).max(1440).optional(),
  note: optionalText(500).optional(),
});

export const sessionListSchema = z.object({
  from: optionalDateTime("from"),
  to: optionalDateTime("to"),
  subjectId: subjectRef.optional(),
  topicId: topicRef.optional(),
  studyBlockId: z.string().optional(),
  limit: qInt(1, 500).optional().describe("Default 50"),
});
