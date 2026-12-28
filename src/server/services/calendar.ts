import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type {
  availabilitySchema,
  blockCreateSchema,
  blockDeleteSchema,
  blockUpdateSchema,
  planContextSchema,
  planDecideSchema,
  planListSchema,
  planProposeSchema,
  rangeSchema,
} from "@/lib/schemas/calendar";
import { blockStatus, plannedVsActual } from "@/lib/study";
import { formatDateTime } from "@/lib/timezone";
import { generateToken, hashToken } from "@/lib/tokens";
import { ApiError } from "../api";
import { loadStats } from "../data";
import { db } from "../db";
import { logDoneBlocks, unlogDoneBlocks } from "./block-time";
import { assertSubjectTopic } from "./common";
import { listTests } from "./tests";

const WEEK_MS = 7 * 86400_000;

const blockInclude = {
  subject: { select: { id: true, name: true, colour: true } },
  topic: { select: { id: true, number: true, name: true } },
  test: { select: { id: true, title: true } },
  sessions: { select: { focusedSeconds: true } },
} satisfies Prisma.StudyBlockInclude;

type BlockRow = Prisma.StudyBlockGetPayload<{ include: typeof blockInclude }>;

function blockView(b: BlockRow, now = new Date()) {
  const actualSeconds = b.sessions.reduce((a, s) => a + s.focusedSeconds, 0);
  const { sessions, ...rest } = b;
  void sessions;
  const endsAt = new Date(b.startsAt.getTime() + b.durationMinutes * 60_000);
  return { ...rest, endsAt, actualSeconds, plannedSeconds: b.durationMinutes * 60, status: blockStatus(b, actualSeconds, now) };
}
export type BlockView = ReturnType<typeof blockView>;

async function assertTest(userId: string, testId: string | null | undefined) {
  if (!testId) return;
  const t = await db.test.findFirst({ where: { id: testId, userId }, select: { id: true } });
  if (!t) throw new ApiError(400, "Validation failed", { testId: "Test not found" });
}

// ---------- Events ----------

/** Tests and study blocks between two instants, as one list sorted by start time. */
export async function listEvents(userId: string, input: z.output<typeof rangeSchema>) {
  const from = new Date(input.from);
  const to = new Date(input.to);
  if (to <= from) throw new ApiError(400, "Validation failed", { to: "Must be after from" });
  if (to.getTime() - from.getTime() > 400 * 86400_000) throw new ApiError(400, "Validation failed", { to: "Ask for at most 400 days at a time" });
  const [blocks, tests] = await Promise.all([
    db.studyBlock.findMany({
      where: { userId, startsAt: { gte: new Date(from.getTime() - 12 * 3600_000), lt: to }, ...(input.includeProposed === false ? { proposed: false } : {}) },
      include: blockInclude,
      orderBy: { startsAt: "asc" },
    }),
    listTests(userId, { status: "all" }),
  ]);
  const events = [
    ...blocks
      .map((b) => blockView(b))
      .filter((b) => b.endsAt > from)
      .map((b) => ({ type: "block" as const, id: b.id, startsAt: b.startsAt, endsAt: b.endsAt, block: b })),
    ...tests
      .filter((t) => t.startsAt >= from && t.startsAt < to)
      .map((t) => ({
        type: "test" as const,
        id: t.id,
        startsAt: t.startsAt,
        endsAt: new Date(t.startsAt.getTime() + (t.durationMinutes ?? 60) * 60_000),
        test: t,
      })),
  ];
  return events.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

// ---------- Study blocks ----------

export async function getBlock(userId: string, id: string) {
  const b = await db.studyBlock.findFirst({ where: { id, userId }, include: blockInclude });
  if (!b) throw new ApiError(404, "Study block not found");
  const sessions = await db.studySession.findMany({ where: { studyBlockId: id }, orderBy: { startedAt: "asc" } });
  return { ...blockView(b), sessions };
}

/** Creates a block, or a weekly series (one row per week) with repeatWeeks. */
export async function createBlock(userId: string, input: z.output<typeof blockCreateSchema>) {
  await assertSubjectTopic(userId, input.subjectId, input.topicId);
  await assertTest(userId, input.testId);
  const weeks = input.repeatWeeks ?? 1;
  const seriesId = weeks > 1 ? randomUUID() : null;
  const start = new Date(input.startsAt).getTime();
  // Wall-clock weekly repeats would need the time zone around DST; an exact
  // 7-day step keeps the same UTC time, which the UI shows in local time.
  const rows = Array.from({ length: weeks }, (_, i) => ({
    userId,
    subjectId: input.subjectId,
    topicId: input.topicId ?? null,
    testId: input.testId ?? null,
    startsAt: new Date(start + i * WEEK_MS),
    durationMinutes: input.durationMinutes,
    notes: input.notes,
    seriesId,
  }));
  if (!seriesId) return { blocks: [blockView(await db.studyBlock.create({ data: rows[0], include: blockInclude }))] };
  await db.studyBlock.createMany({ data: rows });
  const created = await db.studyBlock.findMany({ where: { userId, seriesId }, include: blockInclude, orderBy: { startsAt: "asc" } });
  return { blocks: created.map((b) => blockView(b)) };
}

async function seriesTargets(userId: string, id: string, scope: "one" | "following") {
  const b = await db.studyBlock.findFirst({ where: { id, userId } });
  if (!b) throw new ApiError(404, "Study block not found");
  if (scope === "one" || !b.seriesId) return { block: b, ids: [b.id] };
  const rows = await db.studyBlock.findMany({ where: { userId, seriesId: b.seriesId, startsAt: { gte: b.startsAt } }, select: { id: true } });
  return { block: b, ids: rows.map((r) => r.id) };
}

export async function updateBlock(userId: string, input: z.output<typeof blockUpdateSchema>) {
  const { block, ids } = await seriesTargets(userId, input.id, input.scope);
  const subjectId = input.subjectId ?? block.subjectId;
  const topicId = input.topicId !== undefined ? input.topicId : subjectId !== block.subjectId ? null : block.topicId;
  await assertSubjectTopic(userId, subjectId, topicId);
  await assertTest(userId, input.testId);
  const shiftMs = input.startsAt ? new Date(input.startsAt).getTime() - block.startsAt.getTime() : 0;
  const data: Prisma.StudyBlockUncheckedUpdateManyInput = {
    subjectId,
    topicId,
    ...(input.testId !== undefined ? { testId: input.testId } : {}),
    ...(input.durationMinutes ? { durationMinutes: input.durationMinutes } : {}),
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
    ...(input.status !== undefined ? { manualStatus: input.status } : {}),
  };
  await db.$transaction(async (tx) => {
    await tx.studyBlock.updateMany({ where: { id: { in: ids } }, data });
    if (shiftMs) {
      // Moving one block of a series detaches it; moving "following" shifts them all.
      const rows = await tx.studyBlock.findMany({ where: { id: { in: ids } }, select: { id: true, startsAt: true } });
      for (const r of rows) {
        await tx.studyBlock.update({
          where: { id: r.id },
          data: { startsAt: new Date(r.startsAt.getTime() + shiftMs), ...(input.scope === "one" ? { seriesId: null } : {}) },
        });
      }
    }
    if (input.status === "DONE") {
      // Later blocks of a series haven't been studied yet, so only the chosen one and past ones log time.
      const now = new Date();
      const started = await tx.studyBlock.findMany({ where: { id: { in: ids }, OR: [{ id: block.id }, { startsAt: { lte: now } }] }, select: { id: true } });
      await logDoneBlocks(tx, userId, started.map((r) => r.id), now);
    } else if (input.status !== undefined) {
      await unlogDoneBlocks(tx, userId, ids);
    }
  });
  return getBlock(userId, block.id);
}

export async function deleteBlock(userId: string, input: z.output<typeof blockDeleteSchema>) {
  const { ids } = await seriesTargets(userId, input.id, input.scope);
  await db.studyBlock.deleteMany({ where: { id: { in: ids } } });
  return { deleted: ids.length };
}

/** Planned vs actual time for blocks that have already ended in the last `days` days. */
export async function getPlannedVsActual(userId: string, opts: { days?: number; subjectId?: string | null } = {}) {
  const since = new Date(Date.now() - (opts.days ?? 30) * 86400_000);
  const blocks = await db.studyBlock.findMany({
    where: { userId, proposed: false, startsAt: { gte: since, lt: new Date() }, ...(opts.subjectId ? { subjectId: opts.subjectId } : {}) },
    include: blockInclude,
    orderBy: { startsAt: "desc" },
  });
  const views = blocks.map((b) => blockView(b));
  const summary = plannedVsActual(views, new Map(views.map((b) => [b.id, b.actualSeconds])));
  const counts = { DONE: 0, PARTLY_DONE: 0, SKIPPED: 0, PLANNED: 0, PROPOSED: 0 } as Record<string, number>;
  for (const b of views) if (b.endsAt <= new Date()) counts[b.status] += 1;
  return { ...summary, counts, blocks: views.filter((b) => b.endsAt <= new Date()).slice(0, 50) };
}

// ---------- Availability ----------

const toHm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const fromHm = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

export async function getAvailability(userId: string) {
  const rows = await db.availabilityWindow.findMany({ where: { userId }, orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] });
  return { windows: rows.map((r) => ({ weekday: r.weekday, start: toHm(r.startMinute), end: toHm(r.endMinute) })) };
}

/** Replaces the user's weekly free-time windows. */
export async function setAvailability(userId: string, input: z.output<typeof availabilitySchema>) {
  await db.$transaction([
    db.availabilityWindow.deleteMany({ where: { userId } }),
    db.availabilityWindow.createMany({
      data: input.windows.map((w) => ({ userId, weekday: w.weekday, startMinute: fromHm(w.start), endMinute: fromHm(w.end) })),
    }),
  ]);
  return getAvailability(userId);
}

// ---------- iCal feed ----------

/** Makes a new secret feed URL; the old one stops working. The token is only shown now. */
export async function regenerateFeedToken(userId: string, baseUrl: string) {
  const token = generateToken("stc");
  await db.userSettings.upsert({
    where: { userId },
    create: { userId, calendarFeedTokenHash: hashToken(token) },
    update: { calendarFeedTokenHash: hashToken(token) },
  });
  return { url: `${baseUrl}/api/calendar/feed/${token}.ics`, token };
}

export async function disableFeed(userId: string) {
  await db.userSettings.updateMany({ where: { userId }, data: { calendarFeedTokenHash: null } });
  return { disabled: true };
}

export async function feedStatus(userId: string) {
  const s = await db.userSettings.findUnique({ where: { userId }, select: { calendarFeedTokenHash: true } });
  return { enabled: !!s?.calendarFeedTokenHash };
}

function icsEscape(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
/** Lines over 75 octets are folded (RFC 5545 §3.1), without splitting a UTF-8 character. */
function foldLine(line: string): string {
  const parts: string[] = [];
  let current = "";
  for (const ch of line) {
    if (Buffer.byteLength(current + ch) > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = "";
    }
    current += ch;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** iCalendar text for the feed token, or null when the token is unknown. Read-only, public by URL. */
export async function calendarFeed(token: string, baseUrl: string): Promise<string | null> {
  const settings = await db.userSettings.findUnique({ where: { calendarFeedTokenHash: hashToken(token) }, select: { userId: true } });
  if (!settings) return null;
  const userId = settings.userId;
  const from = new Date(Date.now() - 60 * 86400_000);
  const to = new Date(Date.now() + 330 * 86400_000);
  const events = await listEvents(userId, { from: from.toISOString(), to: to.toISOString(), includeProposed: false });
  const now = icsDate(new Date());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Study Tracker//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Study Tracker"];
  for (const e of events) {
    const summary = e.type === "test" ? `Test: ${e.test.title} (${e.test.subject.name})` : `Study: ${e.block.subject.name}${e.block.topic ? ` · ${e.block.topic.name}` : ""}`;
    const desc = e.type === "test" ? (e.test.notes ?? "") : (e.block.notes ?? "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.type}-${e.id}@study-tracker`,
      `DTSTAMP:${now}`,
      `DTSTART:${icsDate(e.startsAt)}`,
      `DTEND:${icsDate(e.endsAt)}`,
      `SUMMARY:${icsEscape(summary)}`,
      ...(desc ? [`DESCRIPTION:${icsEscape(desc)}`] : []),
      ...(e.type === "test" && e.test.location ? [`LOCATION:${icsEscape(e.test.location)}`] : []),
      `URL:${baseUrl}/${e.type === "test" ? `tests/${e.id}` : "calendar"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

// ---------- Revision plans (drafted by Claude) ----------

/**
 * Everything Claude needs to draft a plan: upcoming tests and what they cover,
 * weakest topics, recent study time, weekly free time and blocks already planned.
 */
export async function getPlanningContext(user: { id: string; timeZone: string }, input: z.output<typeof planContextSchema>) {
  const days = input.days ?? 28;
  const now = new Date();
  const until = new Date(now.getTime() + days * 86400_000);
  const [upcoming, stats, recent, availability, planned, subjects] = await Promise.all([
    listTests(user.id, { status: "upcoming" }),
    loadStats(user, null),
    db.studySession.findMany({
      where: { userId: user.id, startedAt: { gte: new Date(now.getTime() - 14 * 86400_000) } },
      select: { subjectId: true, topicId: true, focusedSeconds: true },
    }),
    getAvailability(user.id),
    db.studyBlock.findMany({ where: { userId: user.id, startsAt: { gte: now, lt: until } }, include: blockInclude, orderBy: { startsAt: "asc" } }),
    db.subject.findMany({ where: { userId: user.id }, select: { id: true, name: true, topics: { select: { id: true, number: true, name: true }, orderBy: { number: "asc" } } } }),
  ]);
  const tests = upcoming.filter((t) => (input.testId ? t.id === input.testId : t.startsAt < until));
  const minutesBy = (key: (s: (typeof recent)[number]) => string | null) => {
    const m = new Map<string, number>();
    for (const s of recent) {
      const k = key(s);
      if (k) m.set(k, (m.get(k) ?? 0) + Math.round(s.focusedSeconds / 60));
    }
    return m;
  };
  const bySubject = minutesBy((s) => s.subjectId);
  const byTopic = minutesBy((s) => s.topicId);
  const subjectName = new Map(subjects.map((s) => [s.id, s.name]));
  const topicName = new Map(subjects.flatMap((s) => s.topics.map((t) => [t.id, `${t.number}. ${t.name}`] as const)));
  return {
    now: now.toISOString(),
    timeZone: user.timeZone,
    planUntil: until.toISOString(),
    upcomingTests: tests.map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject.name,
      subjectId: t.subjectId,
      kind: t.kind,
      startsAt: t.startsAt.toISOString(),
      startsAtLocal: formatDateTime(t.startsAt, user.timeZone),
      papers: t.papers.map((p) => p.code),
      topics: t.topics.map((tp) => `${tp.number}. ${tp.name}`),
    })),
    weakestTopics: stats.weakestTopics.map((t) => ({ subject: subjectName.get(t.subjectId), topic: `${t.number}. ${t.name}`, averagePercent: t.averagePercent, questions: t.questions })),
    studyLast14Days: {
      bySubject: [...bySubject].map(([id, minutes]) => ({ subject: subjectName.get(id), minutes })),
      byTopic: [...byTopic].map(([id, minutes]) => ({ topic: topicName.get(id), minutes })),
    },
    availability: availability.windows.map((w) => ({ ...w, day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][w.weekday] })),
    alreadyPlanned: planned.map((b) => ({
      startsAt: b.startsAt.toISOString(),
      startsAtLocal: formatDateTime(b.startsAt, user.timeZone),
      durationMinutes: b.durationMinutes,
      subject: b.subject.name,
      topic: b.topic?.name ?? null,
      proposed: b.proposed,
    })),
    subjects: subjects.map((s) => ({ id: s.id, name: s.name, topics: s.topics.map((t) => `${t.number}. ${t.name}`) })),
    guidance:
      "Propose blocks with plan_propose inside the availability windows (user's time zone), avoiding blocks already planned. Prioritise topics covered by the next test and the weakest topics. The user reviews the draft before anything is added to their calendar.",
  };
}

const planInclude = {
  test: { select: { id: true, title: true, startsAt: true } },
  blocks: { include: blockInclude, orderBy: { startsAt: "asc" } },
} satisfies Prisma.RevisionPlanInclude;

function planView(p: Prisma.RevisionPlanGetPayload<{ include: typeof planInclude }>) {
  return { ...p, blocks: p.blocks.map((b) => blockView(b)) };
}

/** Saves Claude's proposed blocks as a draft plan; nothing is on the calendar until the user accepts. */
export async function proposePlan(userId: string, input: z.output<typeof planProposeSchema>) {
  await assertTest(userId, input.testId);
  for (const b of input.blocks) await assertSubjectTopic(userId, b.subjectId, b.topicId);
  const plan = await db.revisionPlan.create({
    data: {
      userId,
      title: input.title,
      rationale: input.rationale,
      testId: input.testId ?? null,
      blocks: {
        create: input.blocks.map((b) => ({
          userId,
          subjectId: b.subjectId,
          topicId: b.topicId ?? null,
          testId: input.testId ?? null,
          startsAt: new Date(b.startsAt),
          durationMinutes: b.durationMinutes,
          notes: b.notes,
          proposed: true,
        })),
      },
    },
    include: planInclude,
  });
  const v = planView(plan);
  const outsideAvailability = await countOutsideAvailability(userId, v.blocks);
  return { plan: v, warnings: outsideAvailability ? [`${outsideAvailability} block(s) fall outside the user's availability windows`] : [] };
}

async function countOutsideAvailability(userId: string, blocks: { startsAt: Date; durationMinutes: number }[]) {
  const [{ windows }, user] = await Promise.all([getAvailability(userId), db.user.findUnique({ where: { id: userId }, select: { timezone: true } })]);
  if (!windows.length) return 0;
  const tz = user?.timezone ?? "UTC";
  const { zonedParts } = await import("@/lib/timezone");
  return blocks.filter((b) => {
    const p = zonedParts(b.startsAt, tz);
    const start = p.hour * 60 + p.minute;
    const end = start + b.durationMinutes;
    return !windows.some((w) => w.weekday === p.weekday && fromHm(w.start) <= start && fromHm(w.end) >= end);
  }).length;
}

export async function listPlans(userId: string, input: z.output<typeof planListSchema>) {
  const plans = await db.revisionPlan.findMany({
    where: { userId, ...(input.status ? { status: input.status } : {}) },
    include: planInclude,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return plans.map(planView);
}

export async function getPlan(userId: string, id: string) {
  const p = await db.revisionPlan.findFirst({ where: { id, userId }, include: planInclude });
  if (!p) throw new ApiError(404, "Plan not found");
  return planView(p);
}

/** Accepts a draft: its blocks (or the chosen ones) become normal study blocks; the rest are dropped. */
export async function acceptPlan(userId: string, input: z.output<typeof planDecideSchema>) {
  const plan = await getPlan(userId, input.id);
  if (plan.status !== "DRAFT") throw new ApiError(409, "This plan has already been decided");
  const keep = new Set(input.blockIds ?? plan.blocks.map((b) => b.id));
  await db.$transaction([
    db.studyBlock.updateMany({ where: { planId: plan.id, id: { in: [...keep] } }, data: { proposed: false } }),
    db.studyBlock.deleteMany({ where: { planId: plan.id, proposed: true, id: { notIn: [...keep] } } }),
    db.revisionPlan.update({ where: { id: plan.id }, data: { status: "ACCEPTED", decidedAt: new Date() } }),
  ]);
  return getPlan(userId, plan.id);
}

export async function rejectPlan(userId: string, id: string) {
  const plan = await getPlan(userId, id);
  if (plan.status !== "DRAFT") throw new ApiError(409, "This plan has already been decided");
  await db.$transaction([
    db.studyBlock.deleteMany({ where: { planId: id, proposed: true } }),
    db.revisionPlan.update({ where: { id }, data: { status: "REJECTED", decidedAt: new Date() } }),
  ]);
  return getPlan(userId, id);
}
