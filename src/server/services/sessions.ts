import "server-only";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { sessionCreateSchema, sessionListSchema, sessionUpdateSchema } from "@/lib/schemas/study";
import { ApiError } from "../api";
import { db } from "../db";
import { replaceDoneTime } from "./block-time";
import { assertStudyBlock, assertSubjectTopic, isUniqueViolation } from "./common";

export const sessionInclude = {
  subject: { select: { id: true, name: true, colour: true } },
  topic: { select: { id: true, number: true, name: true } },
} satisfies Prisma.StudySessionInclude;

export async function listSessions(userId: string, f: z.output<typeof sessionListSchema>) {
  const where: Prisma.StudySessionWhereInput = { userId };
  if (f.subjectId) where.subjectId = f.subjectId;
  if (f.topicId) where.topicId = f.topicId;
  if (f.studyBlockId) where.studyBlockId = f.studyBlockId;
  if (f.from || f.to) where.startedAt = { ...(f.from ? { gte: new Date(f.from) } : {}), ...(f.to ? { lt: new Date(f.to) } : {}) };
  return db.studySession.findMany({ where, include: sessionInclude, orderBy: { startedAt: "desc" }, take: f.limit ?? 50 });
}

export async function getSession(userId: string, id: string) {
  const s = await db.studySession.findFirst({ where: { id, userId }, include: sessionInclude });
  if (!s) throw new ApiError(404, "Session not found");
  return s;
}

function focusedSeconds(startedAt: Date, endedAt: Date, focusedMinutes?: number) {
  const span = Math.round((endedAt.getTime() - startedAt.getTime()) / 1000);
  if (focusedMinutes === undefined) return span;
  const f = Math.round(focusedMinutes * 60);
  if (f > span) throw new ApiError(400, "Validation failed", { focusedMinutes: "Cannot be longer than the session" });
  return f;
}

/** Adds a session by hand. Replaying the same clientId returns the first one. */
export async function createSession(userId: string, input: z.output<typeof sessionCreateSchema>) {
  if (input.clientId) {
    const existing = await db.studySession.findUnique({
      where: { userId_clientId: { userId, clientId: input.clientId } },
      include: sessionInclude,
    });
    if (existing) return existing;
  }
  await assertSubjectTopic(userId, input.subjectId, input.topicId);
  if (input.studyBlockId) await assertStudyBlock(userId, input.studyBlockId);
  const startedAt = new Date(input.startedAt);
  const endedAt = new Date(input.endedAt);
  try {
    return await db.$transaction(async (tx) => {
      const session = await tx.studySession.create({
        data: {
          userId,
          subjectId: input.subjectId,
          topicId: input.topicId ?? null,
          studyBlockId: input.studyBlockId ?? null,
          startedAt,
          endedAt,
          focusedSeconds: focusedSeconds(startedAt, endedAt, input.focusedMinutes),
          pomodoros: input.pomodoros ?? 0,
          mode: input.mode ?? null,
          origin: "MANUAL",
          note: input.note,
          clientId: input.clientId ?? null,
        },
        include: sessionInclude,
      });
      await replaceDoneTime(tx, userId, session.studyBlockId, session.focusedSeconds);
      return session;
    });
  } catch (err) {
    // Two replays racing each other: the other one won.
    if (input.clientId && isUniqueViolation(err)) {
      return db.studySession.findUniqueOrThrow({
        where: { userId_clientId: { userId, clientId: input.clientId } },
        include: sessionInclude,
      });
    }
    throw err;
  }
}

export async function updateSession(userId: string, input: z.output<typeof sessionUpdateSchema>) {
  const s = await getSession(userId, input.id);
  const subjectId = input.subjectId ?? s.subjectId;
  const topicId = input.topicId !== undefined ? input.topicId : subjectId !== s.subjectId ? null : s.topicId;
  await assertSubjectTopic(userId, subjectId, topicId);
  const studyBlockId = input.studyBlockId !== undefined ? input.studyBlockId : s.studyBlockId;
  if (studyBlockId) await assertStudyBlock(userId, studyBlockId);
  const startedAt = input.startedAt ? new Date(input.startedAt) : s.startedAt;
  const endedAt = input.endedAt ? new Date(input.endedAt) : s.endedAt;
  if (endedAt <= startedAt) throw new ApiError(400, "Validation failed", { endedAt: "End must be after start" });
  const timesChanged = input.startedAt || input.endedAt;
  const focused =
    input.focusedMinutes !== undefined
      ? focusedSeconds(startedAt, endedAt, input.focusedMinutes)
      : Math.min(s.focusedSeconds, timesChanged ? Math.round((endedAt.getTime() - startedAt.getTime()) / 1000) : s.focusedSeconds);
  return db.studySession.update({
    where: { id: s.id },
    data: {
      subjectId,
      topicId,
      studyBlockId,
      startedAt,
      endedAt,
      focusedSeconds: focused,
      ...(input.note !== undefined ? { note: input.note } : {}),
    },
    include: sessionInclude,
  });
}

export async function deleteSession(userId: string, id: string) {
  await getSession(userId, id);
  await db.studySession.delete({ where: { id } });
  return { deleted: id };
}
