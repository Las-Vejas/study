import "server-only";
import { goalProgress, dailySeries, studyStreak, timeByKey, weeklySeries } from "@/lib/study";
import { startOfWeek } from "@/lib/timezone";
import { db } from "../db";
import { getSettings } from "./settings";

interface StatsUser {
  id: string;
  timeZone: string;
}

/** Today and this week against the daily goal, plus the study streak. */
export async function getStudyToday(user: StatsUser) {
  const now = new Date();
  const weekStart = startOfWeek(now, user.timeZone);
  const since = new Date(Math.min(weekStart.getTime(), now.getTime() - 2 * 86400_000));
  const [settings, sessions, streak] = await Promise.all([
    getSettings(user.id),
    db.studySession.findMany({
      where: { userId: user.id, startedAt: { gte: since } },
      select: { subjectId: true, topicId: true, startedAt: true, focusedSeconds: true },
    }),
    getStreak(user),
  ]);
  return { ...goalProgress(sessions, settings.dailyGoalMinutes, user.timeZone, now), streak };
}

export async function getStreak(user: StatsUser) {
  const since = new Date(Date.now() - 400 * 86400_000);
  const [sessions, questions] = await Promise.all([
    db.studySession.findMany({ where: { userId: user.id, startedAt: { gte: since } }, select: { startedAt: true, focusedSeconds: true } }),
    db.questionLog.findMany({ where: { subject: { userId: user.id }, createdAt: { gte: since } }, select: { createdAt: true } }),
  ]);
  return studyStreak({ sessions, questions }, user.timeZone);
}

/**
 * Study time per subject, topic, day (last `days`) and week (last 12),
 * plus goal progress and the streak.
 */
export async function getStudyStats(user: StatsUser, opts: { days?: number; subjectId?: string } = {}) {
  const days = opts.days ?? 30;
  const since = new Date(Math.min(Date.now() - days * 86400_000, Date.now() - 12 * 7 * 86400_000));
  const [sessions, subjects, topics, today] = await Promise.all([
    db.studySession.findMany({
      where: { userId: user.id, startedAt: { gte: since }, ...(opts.subjectId ? { subjectId: opts.subjectId } : {}) },
      select: { subjectId: true, topicId: true, startedAt: true, focusedSeconds: true, studyBlockId: true },
    }),
    db.subject.findMany({ where: { userId: user.id }, select: { id: true, name: true, colour: true } }),
    db.topic.findMany({ where: { subject: { userId: user.id } }, select: { id: true, number: true, name: true, subjectId: true } }),
    getStudyToday(user),
  ]);
  const inRange = sessions.filter((s) => s.startedAt.getTime() >= Date.now() - days * 86400_000);
  const bySubject = timeByKey(inRange, (s) => s.subjectId);
  const byTopic = timeByKey(inRange, (s) => s.topicId);
  return {
    timeZone: user.timeZone,
    rangeDays: days,
    totalSeconds: inRange.reduce((a, s) => a + s.focusedSeconds, 0),
    sessions: inRange.length,
    today,
    bySubject: subjects
      .map((s) => ({ subjectId: s.id, name: s.name, colour: s.colour, seconds: bySubject.get(s.id) ?? 0 }))
      .filter((s) => s.seconds > 0)
      .sort((a, b) => b.seconds - a.seconds),
    byTopic: topics
      .map((t) => ({ topicId: t.id, subjectId: t.subjectId, number: t.number, name: t.name, seconds: byTopic.get(t.id) ?? 0 }))
      .filter((t) => t.seconds > 0)
      .sort((a, b) => b.seconds - a.seconds),
    daily: dailySeries(inRange, user.timeZone, days),
    weekly: weeklySeries(sessions, user.timeZone, 12),
  };
}

/**
 * For each completed test: minutes studied on its subject in the 14 days
 * before it, next to the result. Shows whether more study went with better results.
 */
export async function getStudyVsResults(user: StatsUser, subjectId?: string | null) {
  const { listTests } = await import("./tests");
  const tests = (await listTests(user.id, { status: "completed", subjectId: subjectId ?? undefined })).filter((t) => t.totals.percent !== null);
  if (!tests.length) return [];
  const earliest = Math.min(...tests.map((t) => t.startsAt.getTime())) - 14 * 86400_000;
  const sessions = await db.studySession.findMany({
    where: { userId: user.id, startedAt: { gte: new Date(earliest) } },
    select: { subjectId: true, startedAt: true, focusedSeconds: true },
  });
  return tests.map((t) => {
    const start = t.startsAt.getTime() - 14 * 86400_000;
    const seconds = sessions
      .filter((s) => s.subjectId === t.subjectId && s.startedAt.getTime() >= start && s.startedAt < t.startsAt)
      .reduce((a, s) => a + s.focusedSeconds, 0);
    return { testId: t.id, title: t.title, subject: t.subject.name, date: t.startsAt.toISOString(), minutesBefore: Math.round(seconds / 60), percent: t.totals.percent, grade: t.totals.grade };
  });
}
