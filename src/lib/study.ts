// Study time statistics: goal progress, time per subject/topic/day/week,
// streaks and planned vs actual time. Pure functions, all in the user's time zone.
import { dayKey, startOfWeek, zonedParts, zonedTimeToUtc } from "./timezone";

export interface SessionLike {
  subjectId: string;
  topicId: string | null;
  startedAt: Date | string;
  focusedSeconds: number;
  studyBlockId?: string | null;
}

/** Start of today (00:00) in the time zone. */
export function startOfDay(now: Date, timeZone: string): Date {
  const p = zonedParts(now, timeZone);
  return zonedTimeToUtc(p.year, p.month, p.day, timeZone);
}

/** Adds whole days to a "YYYY-MM-DD" key. */
export function addDaysKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function goalProgress(sessions: SessionLike[], goalMinutes: number, timeZone: string, now = new Date()) {
  const today = startOfDay(now, timeZone).getTime();
  const week = startOfWeek(now, timeZone).getTime();
  let todaySec = 0;
  let weekSec = 0;
  for (const s of sessions) {
    const t = new Date(s.startedAt).getTime();
    if (t >= week) weekSec += s.focusedSeconds;
    if (t >= today) todaySec += s.focusedSeconds;
  }
  const goalSec = goalMinutes * 60;
  return {
    todaySeconds: todaySec,
    weekSeconds: weekSec,
    goalMinutes,
    weekGoalMinutes: goalMinutes * 7,
    todayPercent: goalSec ? Math.min(100, (todaySec / goalSec) * 100) : 0,
    weekPercent: goalSec ? Math.min(100, (weekSec / (goalSec * 7)) * 100) : 0,
  };
}

export function timeByKey<K extends string>(sessions: SessionLike[], key: (s: SessionLike) => K | null) {
  const out = new Map<K, number>();
  for (const s of sessions) {
    const k = key(s);
    if (k === null) continue;
    out.set(k, (out.get(k) ?? 0) + s.focusedSeconds);
  }
  return out;
}

/** Seconds studied on each of the last `days` days (oldest first), keyed "YYYY-MM-DD". */
export function dailySeries(sessions: SessionLike[], timeZone: string, days: number, now = new Date()) {
  const todayKey = dayKey(now, timeZone);
  const keys = Array.from({ length: days }, (_, i) => addDaysKey(todayKey, i - days + 1));
  const totals = timeByKey(sessions, (s) => dayKey(new Date(s.startedAt), timeZone));
  return keys.map((day) => ({ day, seconds: totals.get(day) ?? 0 }));
}

/** Seconds studied in each of the last `weeks` weeks (Monday start, oldest first). */
export function weeklySeries(sessions: SessionLike[], timeZone: string, weeks: number, now = new Date()) {
  const thisWeek = dayKey(startOfWeek(now, timeZone), timeZone);
  const keys = Array.from({ length: weeks }, (_, i) => addDaysKey(thisWeek, (i - weeks + 1) * 7));
  const totals = timeByKey(sessions, (s) => dayKey(startOfWeek(new Date(s.startedAt), timeZone), timeZone));
  return keys.map((week) => ({ week, seconds: totals.get(week) ?? 0 }));
}

/**
 * A study day has at least one timed session or one logged question. The
 * current streak counts back from today, or from yesterday if nothing has
 * happened yet today (so the streak isn't "lost" first thing in the morning).
 */
export function studyStreak(
  activity: { sessions: { startedAt: Date | string; focusedSeconds: number }[]; questions: { createdAt: Date | string }[] },
  timeZone: string,
  now = new Date(),
) {
  const days = new Set<string>();
  for (const s of activity.sessions) if (s.focusedSeconds > 0) days.add(dayKey(new Date(s.startedAt), timeZone));
  for (const q of activity.questions) days.add(dayKey(new Date(q.createdAt), timeZone));

  const today = dayKey(now, timeZone);
  let cursor = days.has(today) ? today : addDaysKey(today, -1);
  let current = 0;
  while (days.has(cursor)) {
    current += 1;
    cursor = addDaysKey(cursor, -1);
  }

  const sortedDays = [...days].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sortedDays) {
    run = prev && addDaysKey(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest, studiedToday: days.has(today), activeDays: days.size };
}

export type BlockStatus = "PROPOSED" | "PLANNED" | "DONE" | "PARTLY_DONE" | "SKIPPED";

/** At least this share of the planned time counts as done. */
export const BLOCK_DONE_RATIO = 0.9;

/**
 * A block's status comes from the timed sessions linked to it, unless the user
 * set it by hand. A past block with no time studied counts as skipped.
 */
export function blockStatus(
  block: { startsAt: Date | string; durationMinutes: number; proposed: boolean; manualStatus: string | null },
  actualSeconds: number,
  now = new Date(),
): BlockStatus {
  if (block.proposed) return "PROPOSED";
  if (block.manualStatus) return block.manualStatus as BlockStatus;
  const planned = block.durationMinutes * 60;
  if (planned > 0 && actualSeconds >= planned * BLOCK_DONE_RATIO) return "DONE";
  if (actualSeconds > 0) return "PARTLY_DONE";
  const end = new Date(block.startsAt).getTime() + planned * 1000;
  return end < now.getTime() ? "SKIPPED" : "PLANNED";
}

/**
 * The time to log when a block is marked done by hand: whatever is missing from
 * the planned time. It ends with the block, or now if the block isn't over yet.
 * Null when less than a minute is missing.
 */
export function missingBlockTime(block: { startsAt: Date | string; durationMinutes: number }, actualSeconds: number, now = new Date()) {
  const seconds = block.durationMinutes * 60 - actualSeconds;
  if (seconds < 60) return null;
  const blockEnd = new Date(block.startsAt).getTime() + block.durationMinutes * 60_000;
  const end = Math.min(blockEnd, now.getTime());
  return { startedAt: new Date(end - seconds * 1000), endedAt: new Date(end), focusedSeconds: seconds };
}

/** Planned vs actual seconds for blocks that have already ended. */
export function plannedVsActual(
  blocks: { id: string; startsAt: Date | string; durationMinutes: number; proposed: boolean }[],
  actualByBlock: Map<string, number>,
  now = new Date(),
) {
  let planned = 0;
  let actual = 0;
  let count = 0;
  for (const b of blocks) {
    if (b.proposed) continue;
    const end = new Date(b.startsAt).getTime() + b.durationMinutes * 60_000;
    if (end > now.getTime()) continue;
    planned += b.durationMinutes * 60;
    actual += actualByBlock.get(b.id) ?? 0;
    count += 1;
  }
  return { blocks: count, plannedSeconds: planned, actualSeconds: actual, percent: planned ? (actual / planned) * 100 : null };
}
