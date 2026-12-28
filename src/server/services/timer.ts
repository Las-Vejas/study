import "server-only";
import type { ActiveTimer, Prisma } from "@prisma/client";
import type { z } from "zod";
import type { timerEventSchema, timerStartSchema, timerStopSchema, timerTagsSchema } from "@/lib/schemas/study";
import { allowedEvents, computeTimerState, type TimerConfig, type TimerEvent, type TimerMode } from "@/lib/timer";
import { ApiError } from "../api";
import { db } from "../db";
import { replaceDoneTime } from "./block-time";
import { assertStudyBlock, assertSubjectTopic, isUniqueViolation } from "./common";
import { getSettings, timerConfigFrom } from "./settings";

/** How far in the future a client may date an event (clock drift). */
const MAX_CLOCK_SKEW_MS = 60_000;

export interface TimerView {
  mode: TimerMode;
  config: TimerConfig;
  events: TimerEvent[];
  subjectId: string | null;
  topicId: string | null;
  studyBlockId: string | null;
  note: string | null;
  version: number;
  startedAt: string;
  updatedAt: string;
  serverNow: string;
  state: ReturnType<typeof computeTimerState>;
  subject: { id: string; name: string; colour: string | null } | null;
  topic: { id: string; number: number; name: string } | null;
}

async function toView(row: ActiveTimer, now = new Date()): Promise<TimerView> {
  const [subject, topic] = await Promise.all([
    row.subjectId ? db.subject.findUnique({ where: { id: row.subjectId }, select: { id: true, name: true, colour: true } }) : null,
    row.topicId ? db.topic.findUnique({ where: { id: row.topicId }, select: { id: true, number: true, name: true } }) : null,
  ]);
  const config = row.config as unknown as TimerConfig;
  const events = row.events as unknown as TimerEvent[];
  return {
    mode: row.mode,
    config,
    events,
    subjectId: row.subjectId,
    topicId: row.topicId,
    studyBlockId: row.studyBlockId,
    note: row.note,
    version: row.version,
    startedAt: row.startedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    serverNow: now.toISOString(),
    state: computeTimerState(row.mode, config, events, now),
    subject,
    topic,
  };
}

async function loadRow(userId: string) {
  return db.activeTimer.findUnique({ where: { userId } });
}

async function conflict(userId: string): Promise<never> {
  const row = await loadRow(userId);
  throw new ApiError(409, "The timer was changed on another device. Showing the latest version.", undefined, {
    current: row ? await toView(row) : null,
  });
}

/** Event time: now, or a client time (offline) clamped to [last event, now + skew]. */
function eventTime(at: string | undefined, events: TimerEvent[], now: Date): Date {
  if (!at) return now;
  const t = new Date(at).getTime();
  const last = events.length ? Math.max(...events.map((e) => new Date(e.at).getTime())) : 0;
  return new Date(Math.min(Math.max(t, last), now.getTime() + MAX_CLOCK_SKEW_MS));
}

/** The user's running timer with its computed phase and remaining time, or null. */
export async function getTimer(userId: string): Promise<TimerView | null> {
  const row = await loadRow(userId);
  return row ? toView(row) : null;
}

export async function startTimer(userId: string, input: z.output<typeof timerStartSchema>): Promise<TimerView> {
  await assertSubjectTopic(userId, input.subjectId, input.topicId);
  await assertStudyBlock(userId, input.studyBlockId);
  const settings = await getSettings(userId);
  const now = new Date();
  const at = input.at ? new Date(Math.min(new Date(input.at).getTime(), now.getTime() + MAX_CLOCK_SKEW_MS)) : now;
  const config = timerConfigFrom(settings, input.countdownMinutes);
  try {
    const row = await db.activeTimer.create({
      data: {
        userId,
        mode: input.mode,
        config: config as unknown as Prisma.InputJsonValue,
        events: [{ type: "start", at: at.toISOString() }],
        subjectId: input.subjectId,
        topicId: input.topicId ?? null,
        studyBlockId: input.studyBlockId ?? null,
        note: input.note,
        startedAt: at,
      },
    });
    return toView(row);
  } catch (err) {
    if (isUniqueViolation(err)) {
      const row = await loadRow(userId);
      throw new ApiError(409, "A timer is already running. Stop it before starting a new one.", undefined, {
        current: row ? await toView(row) : null,
      });
    }
    throw err;
  }
}

/** Pause, resume, skip to the next phase, or start the next phase while waiting. */
export async function timerEvent(userId: string, input: z.output<typeof timerEventSchema>): Promise<TimerView> {
  const row = await loadRow(userId);
  if (!row) throw new ApiError(404, "No timer is running");
  if (input.expectedVersion !== undefined && input.expectedVersion !== row.version) await conflict(userId);
  const now = new Date();
  const events = row.events as unknown as TimerEvent[];
  const at = eventTime(input.at, events, now);
  const state = computeTimerState(row.mode, row.config as unknown as TimerConfig, events, at);
  if (!allowedEvents(state).includes(input.type)) {
    throw new ApiError(409, `Cannot ${input.type} a timer that is ${state.status}`, undefined, { current: await toView(row, now) });
  }
  const next = [...events, { type: input.type, at: at.toISOString() }];
  const { count } = await db.activeTimer.updateMany({
    where: { userId, version: row.version },
    data: { events: next as unknown as Prisma.InputJsonValue, version: { increment: 1 } },
  });
  if (count === 0) await conflict(userId);
  return toView((await loadRow(userId))!, now);
}

/** Changes what the running timer is tagged with. */
export async function updateTimerTags(userId: string, input: z.output<typeof timerTagsSchema>): Promise<TimerView> {
  const row = await loadRow(userId);
  if (!row) throw new ApiError(404, "No timer is running");
  if (input.expectedVersion !== undefined && input.expectedVersion !== row.version) await conflict(userId);
  const subjectId = input.subjectId ?? row.subjectId!;
  const subjectChanged = subjectId !== row.subjectId;
  const topicId = input.topicId !== undefined ? input.topicId : subjectChanged ? null : row.topicId;
  await assertSubjectTopic(userId, subjectId, topicId);
  const studyBlockId = input.studyBlockId !== undefined ? input.studyBlockId : row.studyBlockId;
  await assertStudyBlock(userId, studyBlockId);
  const { count } = await db.activeTimer.updateMany({
    where: { userId, version: row.version },
    data: {
      subjectId,
      topicId,
      studyBlockId,
      ...(input.note !== undefined && input.note !== null ? { note: input.note } : {}),
      version: { increment: 1 },
    },
  });
  if (count === 0) await conflict(userId);
  return toView((await loadRow(userId))!);
}

/**
 * Ends the timer and saves a study session with the focused time (breaks and
 * pauses excluded). `discard` drops it instead. With a `clientId`, a replayed
 * stop returns the session that was already saved.
 */
export async function stopTimer(userId: string, input: z.output<typeof timerStopSchema>) {
  if (input.clientId) {
    const existing = await db.studySession.findUnique({ where: { userId_clientId: { userId, clientId: input.clientId } } });
    if (existing) return { session: existing, discarded: false };
  }
  const row = await loadRow(userId);
  if (!row) throw new ApiError(404, "No timer is running");
  if (input.expectedVersion !== undefined && input.expectedVersion !== row.version) await conflict(userId);
  const now = new Date();
  const events = row.events as unknown as TimerEvent[];
  const at = eventTime(input.at, events, now);
  const state = computeTimerState(row.mode, row.config as unknown as TimerConfig, events, at);

  const { count } = await db.activeTimer.deleteMany({ where: { userId, version: row.version } });
  if (count === 0) await conflict(userId);
  if (input.discard || !row.subjectId) return { session: null, discarded: true };

  const session = await db.studySession.create({
    data: {
      userId,
      subjectId: row.subjectId,
      topicId: row.topicId,
      studyBlockId: row.studyBlockId,
      mode: row.mode,
      origin: "TIMER",
      startedAt: row.startedAt,
      endedAt: at,
      focusedSeconds: Math.round(state.focusedMs / 1000),
      pomodoros: state.pomodorosCompleted,
      note: input.note ?? row.note,
      clientId: input.clientId ?? null,
    },
  });
  await replaceDoneTime(db, userId, session.studyBlockId, session.focusedSeconds);
  return { session, discarded: false };
}
