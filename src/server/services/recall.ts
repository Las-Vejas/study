import "server-only";
// Logs the time a user spends on flashcards in Recall as study sessions. Recall is
// only read. Each user connects their own account with an API token.
import { Prisma } from "@prisma/client";
import type { z } from "zod";
import { addSpan, firstOutside, folderOf, GAP_MS, inSpans, matchSubject, type recallConnectSchema, type recallFoldersSchema, type RecallTime, recallTimeSchema, sessionsFrom, type Span } from "@/lib/recall";
import { ApiError } from "../api";
import { db } from "../db";
import { seal, unseal } from "../secret-box";

const PURPOSE = "recall-key";
const DAY_MS = 24 * 60 * 60 * 1000;
const PAST_DAYS = 30;
const STALE_MS = 10 * 60 * 1000;
/** A sync that has not finished after this long was cut off, e.g. by a restart. */
const STUCK_MS = 3 * 60 * 1000;

/** `chosen`: the user picked it, so it is never matched by name again. */
type Folder = { name: string; decks: number; subjectId: string | null; chosen: boolean };
type Folders = Record<string, Folder>;
/** Deck id → the time that has been logged. */
type Logged = Record<string, Span[]>;

/** Reads what older versions saved too: one number, up to which everything since `logFrom` was logged. */
const loggedOf = (c: { logged: Prisma.JsonValue; logFrom: Date }): Logged =>
  Object.fromEntries(Object.entries(c.logged as Record<string, Span[] | number>).map(([id, v]) => [id, typeof v === "number" ? addSpan([], [c.logFrom.getTime(), v]) : v]));

const site = () => (process.env.RECALL_URL || "https://recall.vejas.zip").replace(/\/+$/, "");

async function ask(key: string, since: number): Promise<RecallTime> {
  let res: Response;
  try {
    res = await fetch(`${site()}/api/stats/time?since=${since}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      cache: "no-store",
      redirect: "error", // never hand the token to another address
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ApiError(502, "Recall could not be reached. Try again later.");
  }
  if (res.status === 401) throw new ApiError(400, "Recall did not accept the token. Make a new one in Recall and connect again.");
  if (!res.ok) throw new ApiError(502, `Recall answered with an error (${res.status}). Try again later.`);
  const parsed = recallTimeSchema.safeParse(await res.json().catch(() => null));
  if (!parsed.success) throw new ApiError(502, "Recall sent an answer this app does not understand.");
  return parsed.data;
}

export interface RecallStatus {
  connected: boolean;
  site: string;
  username: string | null;
  syncedAt: string | null;
  error: string | null;
  /** Sessions in the log that came from Recall. */
  sessions: number;
  /** Folders, and decks outside any folder, with the subject their time is logged under. */
  folders: {
    key: string;
    name: string;
    decks: number;
    subjectId: string | null;
    /** No subject yet, so its time is kept for when the user chooses one. */
    waiting: boolean;
  }[];
}

export async function getRecall(userId: string): Promise<RecallStatus> {
  const [row, sessions] = await Promise.all([
    db.recallConnection.findUnique({ where: { userId } }),
    db.studySession.count({ where: { userId, origin: "RECALL" } }),
  ]);
  const c = row?.keyEnc ? row : null;
  return {
    connected: !!c,
    site: site(),
    username: c?.username ?? null,
    syncedAt: c?.syncedAt?.toISOString() ?? null,
    error: c?.error ?? null,
    sessions,
    folders: Object.entries((c?.folders ?? {}) as Folders)
      .map(([key, f]) => ({ key, name: f.name, decks: f.decks, subjectId: f.subjectId, waiting: !f.subjectId && !f.chosen }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

/** Connected, and not tried in the last 10 minutes. */
export async function isRecallStale(userId: string): Promise<boolean> {
  const c = await db.recallConnection.findUnique({ where: { userId }, select: { keyEnc: true, triedAt: true } });
  return !!c?.keyEnc && Date.now() - (c.triedAt?.getTime() ?? 0) > STALE_MS;
}

/** Checks the token with Recall, keeps it encrypted and logs what there is. */
export async function connectRecall(userId: string, input: z.output<typeof recallConnectSchema>): Promise<RecallStatus> {
  const now = Date.now();
  const { username } = await ask(input.key, now);
  const logFrom = new Date(input.past ? now - PAST_DAYS * DAY_MS : now);
  const old = await db.recallConnection.findUnique({ where: { userId } });
  // Connecting again: what was logged before is remembered, so that `past` only fills in the rest.
  let logged = old ? loggedOf(old) : {};
  // Older versions also marked time as logged that they had skipped when connecting again.
  const unsure = !!old && Object.values(old.logged as object).some((v) => typeof v === "number");
  if (unsure && !(await db.studySession.count({ where: { userId, origin: "RECALL" } }))) logged = {};
  const data = { keyEnc: seal(input.key, PURPOSE), username, logFrom, logged, error: null, triedAt: null, syncingAt: null };
  await db.recallConnection.upsert({ where: { userId }, create: { userId, ...data }, update: data });
  try {
    await syncRecall(userId);
  } catch (err) {
    if (!(err instanceof ApiError)) throw err; // the reason is saved, and the status shows it
  }
  return getRecall(userId);
}

/** Forgets the token. Logged sessions stay, and so does what was logged, so connecting again adds nothing twice. */
export async function disconnectRecall(userId: string): Promise<RecallStatus> {
  await db.recallConnection.updateMany({ where: { userId }, data: { keyEnc: "", error: null } });
  return getRecall(userId);
}

/** Chooses the subjects for folders, then logs the time that was waiting for one. */
export async function setRecallFolders(userId: string, input: z.output<typeof recallFoldersSchema>): Promise<RecallStatus> {
  const wanted = [...new Set(Object.values(input.folders).filter((id) => id !== null))];
  const found = await db.subject.count({ where: { userId, id: { in: wanted } } });
  if (found !== wanted.length) throw new ApiError(400, "Validation failed", { folders: "Subject not found" });
  const r = await run(userId, input.folders);
  if (r.busy) throw new ApiError(409, "Time from Recall is being logged right now. Try again in a moment.");
  return getRecall(userId);
}

export interface RecallSyncResult {
  /** Sessions added. */
  added: number;
  /** Another sync was already running, so this one did nothing. */
  busy: boolean;
}

export async function syncRecall(userId: string): Promise<RecallSyncResult> {
  return run(userId, {});
}

async function run(userId: string, choices: Record<string, string | null>): Promise<RecallSyncResult> {
  const now = new Date();
  const claimed = await db.recallConnection.updateMany({
    where: { userId, keyEnc: { not: "" }, OR: [{ syncingAt: null }, { syncingAt: { lt: new Date(now.getTime() - STUCK_MS) } }] },
    data: { syncingAt: now, triedAt: now },
  });
  if (!claimed.count) {
    if (await db.recallConnection.count({ where: { userId, keyEnc: { not: "" } } })) return { added: 0, busy: true };
    throw new ApiError(400, "Connect Recall in Settings first");
  }
  try {
    const added = await log(userId, choices, now.getTime());
    await db.recallConnection.updateMany({ where: { userId }, data: { syncingAt: null, syncedAt: new Date(), error: null } });
    return { added, busy: false };
  } catch (err) {
    const error = err instanceof ApiError ? err.message : "Something went wrong while reading from Recall.";
    await db.recallConnection.updateMany({ where: { userId }, data: { syncingAt: null, error } });
    throw err;
  }
}

async function log(userId: string, choices: Record<string, string | null>, now: number): Promise<number> {
  const [c, subjects] = await Promise.all([
    db.recallConnection.findUniqueOrThrow({ where: { userId } }),
    db.subject.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, code: true } }),
  ]);
  const key = unseal(c.keyEnc, PURPOSE);
  if (!key) throw new ApiError(400, "The saved Recall token can't be read any more. Connect again with a new token.");

  // The decks first: which of them have a subject decides how far back to ask.
  const { username, decks } = await ask(key, now);
  const before = c.folders as Folders;
  const folders: Folders = {};
  for (const d of decks) {
    const { key: id, name } = folderOf(d);
    if (folders[id]) {
      folders[id].decks++;
      continue;
    }
    const old = before[id];
    const chosen = id in choices || !!old?.chosen;
    let subjectId = id in choices ? choices[id] : (old?.subjectId ?? null);
    if (!subjects.some((s) => s.id === subjectId)) subjectId = null; // also when it was deleted
    if (!chosen) subjectId ??= matchSubject(name, subjects);
    folders[id] = { name, decks: 1, subjectId, chosen };
  }

  const logged = loggedOf(c);
  const logFrom = c.logFrom.getTime();
  const spans = (deck: number) => logged[deck] ?? [];
  const decksOf = new Map<string, number[]>();
  const ignored: number[] = [];
  for (const d of decks) {
    const f = folders[folderOf(d).key];
    if (f.subjectId) decksOf.set(f.subjectId, [...(decksOf.get(f.subjectId) ?? []), d.id]);
    else if (f.chosen) ignored.push(d.id);
  }

  const data: Prisma.StudySessionCreateManyInput[] = [];
  const mapped = [...decksOf.values()].flat();
  let until = now - GAP_MS;
  if (mapped.length) {
    const since = Math.min(...mapped.map((id) => firstOutside(spans(id), logFrom)));
    const [{ reviews }, timer] = await Promise.all([ask(key, since), db.activeTimer.findUnique({ where: { userId }, select: { startedAt: true } })]);
    // What the running timer covers is only known once it stops.
    if (timer) until = Math.min(until, timer.startedAt.getTime());
    const [others, blocks] = await Promise.all([
      db.studySession.findMany({
        where: { userId, origin: { not: "RECALL" }, endedAt: { gt: new Date(since - GAP_MS) } },
        select: { startedAt: true, endedAt: true },
      }),
      db.studyBlock.findMany({
        where: { userId, proposed: false, startsAt: { gt: new Date(since - DAY_MS), lt: new Date(now) } },
        orderBy: { startsAt: "asc" },
        select: { id: true, subjectId: true, startsAt: true, durationMinutes: true },
      }),
    ]);
    const busy = others.map((s): [number, number] => [s.startedAt.getTime(), s.endedAt.getTime()]);
    for (const [subjectId, ids] of decksOf) {
      const own = new Set(ids);
      const items = reviews.filter(([at, , deck]) => own.has(deck) && at >= logFrom && !inSpans(spans(deck), at)).map(([at, ms]) => ({ at, ms }));
      const found = sessionsFrom(items, busy, until);
      for (const s of found.sessions) {
        // Flashcards during a planned block of that subject count towards the block.
        const block = blocks.find(
          (b) => b.subjectId === subjectId && s.startedAt.getTime() < b.startsAt.getTime() + b.durationMinutes * 60_000 && s.endedAt > b.startsAt,
        );
        data.push({ ...s, userId, subjectId, studyBlockId: block?.id ?? null, origin: "RECALL", clientId: `recall:${subjectId}:${s.startedAt.getTime()}` });
      }
      for (const id of ids) logged[id] = addSpan(spans(id), [logFrom, found.doneTo]);
    }
  }
  for (const id of ignored) logged[id] = addSpan(spans(id), [logFrom, until]);

  const [{ count }] = await db.$transaction([
    db.studySession.createMany({ data, skipDuplicates: true }),
    db.recallConnection.update({ where: { userId }, data: { username, folders, logged } }),
  ]);
  return count;
}
