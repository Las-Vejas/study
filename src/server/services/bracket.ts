import "server-only";
// Copies the past-paper questions a user scored in Bracket into their question
// log. Bracket is only read. Each user connects their own account with an API key.
import { Prisma } from "@prisma/client";
import type { z } from "zod";
import {
  type BracketAnswer,
  bracketMeSchema,
  bracketPageSchema,
  changesTo,
  clientIdOf,
  entryFrom,
  findTopic,
  PREFIX,
  readPaperCode,
  topicKey,
} from "@/lib/bracket";
import { bracketTopicsSchema, type TopicLists, topicListsFrom } from "@/lib/bracket-topics";
import { ApiError } from "../api";
import { db } from "../db";
import { seal, unseal } from "../secret-box";

const PURPOSE = "bracket-key";
const STALE_MS = 60 * 60 * 1000;
/** A sync that has not finished after this long was cut off, e.g. by a restart. */
const STUCK_MS = 3 * 60 * 1000;
const MOST_PAGES = 100;

const site = () => (process.env.BRACKET_URL || "https://bracketpapers.study").replace(/\/+$/, "");

async function ask<S extends z.ZodType>(key: string, path: string, schema: S): Promise<z.output<S>> {
  let res: Response;
  try {
    res = await fetch(`${site()}/api/v1/${path}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      cache: "no-store",
      redirect: "error", // never hand the key to another address
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ApiError(502, "Bracket could not be reached. Try again later.");
  }
  if (res.status === 401) throw new ApiError(400, "Bracket did not accept the key. Make a new one in Bracket and connect again.");
  if (res.status === 403) throw new ApiError(400, "Bracket refuses this key at the moment. Check your account there.");
  if (res.status === 429) throw new ApiError(429, "Bracket was asked too often. Try again in 15 minutes.");
  if (!res.ok) throw new ApiError(502, `Bracket answered with an error (${res.status}). Try again later.`);
  const parsed = schema.safeParse(await res.json().catch(() => null));
  if (!parsed.success) throw new ApiError(502, "Bracket sent an answer this app does not understand.");
  return parsed.data;
}

async function allAnswers(key: string): Promise<BracketAnswer[]> {
  const found = new Map<string, BracketAnswer>();
  let start = 0;
  for (let i = 0; i < MOST_PAGES; i++) {
    const page = await ask(key, `answers?start=${start}`, bracketPageSchema);
    for (const a of page.answers) found.set(clientIdOf(a), a);
    start += page.answers.length;
    if (start >= page.count) return [...found.values()];
    if (!page.answers.length) break;
  }
  throw new ApiError(502, "Bracket did not send all your questions. Try again later.");
}

/** Null when they can't be had. The scores matter more, so that never stops a sync. */
async function currentTopics(key: string): Promise<TopicLists | null> {
  try {
    return topicListsFrom(await ask(key, "topics", bracketTopicsSchema));
  } catch (err) {
    if (err instanceof ApiError) return null;
    throw err;
  }
}

/** Bracket's topics as the user's last sync found them. Undefined without a connected account. */
export async function savedTopicLists(userId: string): Promise<TopicLists | undefined> {
  const row = await db.bracketConnection.findUnique({ where: { userId }, select: { topicLists: true } });
  return (row?.topicLists as TopicLists | null | undefined) ?? undefined;
}

export interface BracketStatus {
  connected: boolean;
  site: string;
  username: string | null;
  syncedAt: string | null;
  error: string | null;
  questions: number;
  /** Syllabus codes with scores in Bracket but no subject here. */
  missing: string[];
  /** Not tried in the last hour. */
  stale: boolean;
}

export async function getBracket(userId: string): Promise<BracketStatus> {
  const [row, questions] = await Promise.all([
    db.bracketConnection.findUnique({ where: { userId }, omit: { topicLists: true, topicMap: true } }),
    db.questionLog.count({ where: { subject: { userId }, clientId: { startsWith: PREFIX } } }),
  ]);
  const c = row?.keyEnc ? row : null;
  return {
    connected: !!c,
    site: site(),
    username: c?.username ?? null,
    syncedAt: c?.syncedAt?.toISOString() ?? null,
    error: c?.error ?? null,
    questions,
    missing: c?.missing ?? [],
    stale: !!c && Date.now() - (c.triedAt?.getTime() ?? 0) > STALE_MS,
  };
}

/** Checks the key with Bracket, keeps it encrypted and copies everything once. */
export async function connectBracket(userId: string, key: string): Promise<BracketStatus> {
  const { username } = await ask(key, "me", bracketMeSchema);
  const data = { keyEnc: seal(key, PURPOSE), username, error: null, triedAt: null, syncingAt: null };
  await db.bracketConnection.upsert({ where: { userId }, create: { userId, ...data }, update: { ...data, connectedAt: new Date() } });
  try {
    await syncBracket(userId);
  } catch (err) {
    if (!(err instanceof ApiError)) throw err; // the reason is saved, and the status shows it
  }
  return getBracket(userId);
}

/**
 * Forgets the key. Questions that were copied stay in the log, and so does the list
 * of deleted ones, so connecting again with a new key does not bring those back.
 */
export async function disconnectBracket(userId: string): Promise<BracketStatus> {
  await db.bracketConnection.updateMany({ where: { userId }, data: { keyEnc: "", error: null, missing: [], topicLists: Prisma.DbNull } });
  return getBracket(userId);
}

export interface BracketSyncResult {
  added: number;
  updated: number;
  removed: number;
  /** Another sync was already running, so this one did nothing. */
  busy: boolean;
}

export async function syncBracket(userId: string): Promise<BracketSyncResult> {
  const now = new Date();
  const claimed = await db.bracketConnection.updateMany({
    where: { userId, keyEnc: { not: "" }, OR: [{ syncingAt: null }, { syncingAt: { lt: new Date(now.getTime() - STUCK_MS) } }] },
    data: { syncingAt: now, triedAt: now },
  });
  if (!claimed.count) {
    if (await db.bracketConnection.count({ where: { userId, keyEnc: { not: "" } } })) return { added: 0, updated: 0, removed: 0, busy: true };
    throw new ApiError(400, "Connect Bracket in Settings first");
  }
  try {
    const { keyEnc } = await db.bracketConnection.findUniqueOrThrow({ where: { userId } });
    const key = unseal(keyEnc, PURPOSE);
    if (!key) throw new ApiError(400, "The saved Bracket key can't be read any more. Connect again with a new key.");
    const [answers, topicLists] = await Promise.all([allAnswers(key), currentTopics(key)]);
    const result = await copy(userId, answers);
    await db.bracketConnection.updateMany({ where: { userId }, data: { syncingAt: null, syncedAt: new Date(), error: null, ...(topicLists && { topicLists }) } });
    return { ...result, busy: false };
  } catch (err) {
    const error = err instanceof ApiError ? err.message : "Something went wrong while copying from Bracket.";
    await db.bracketConnection.updateMany({ where: { userId }, data: { syncingAt: null, error } });
    throw err;
  }
}

async function copy(userId: string, answers: BracketAnswer[]) {
  const [connection, subjects, logged] = await Promise.all([
    db.bracketConnection.findUniqueOrThrow({ where: { userId } }),
    db.subject.findMany({ where: { userId, code: { not: null } }, orderBy: { createdAt: "asc" }, include: { topics: true, papers: true } }),
    db.questionLog.findMany({ where: { subject: { userId }, clientId: { startsWith: PREFIX } } }),
  ]);
  const skipped = new Set(connection.skipped);
  const topicMap = { ...(connection.topicMap as Record<string, string>) };
  const old = new Map(logged.map((q) => [q.clientId!, q]));
  const missing = new Set<string>();
  const create = [];
  let updated = 0;

  for (const a of answers) {
    const id = clientIdOf(a);
    const before = old.get(id);
    if (before) {
      const change = changesTo(before, entryFrom(a));
      if (change) {
        await db.questionLog.updateMany({ where: { id: before.id }, data: change });
        updated++;
      }
      continue;
    }
    if (skipped.has(id) || a.out_of < 1) continue;
    const subject = subjects.find((s) => s.code?.trim() === a.syllabus);
    if (!subject) {
      missing.add(a.syllabus);
      continue;
    }
    const keyOfTopic = topicKey(a);
    const topic = findTopic(keyOfTopic, subject.topics, topicMap);
    if ("create" in topic) {
      const number = Math.max(0, ...subject.topics.map((t) => t.number)) + 1;
      const made = await db.topic.create({ data: { subjectId: subject.id, number, name: topic.create } });
      subject.topics.push(made);
      topicMap[keyOfTopic] = made.id;
    } else {
      topicMap[keyOfTopic] = topic.id;
    }
    const code = readPaperCode(a.code);
    let paper = code && subject.papers.find((p) => p.code.trim().toUpperCase() === code.paper);
    if (code && !paper) {
      paper = await db.paper.create({ data: { subjectId: subject.id, code: code.paper, name: code.paperName } });
      subject.papers.push(paper);
    }
    const done = new Date(a.paper_started);
    create.push({
      ...entryFrom(a),
      clientId: id,
      subjectId: subject.id,
      topicId: topicMap[keyOfTopic],
      paperId: paper?.id ?? null,
      createdAt: Number.isNaN(done.getTime()) ? new Date() : done,
    });
  }
  const { count: added } = await db.questionLog.createMany({ data: create, skipDuplicates: true });

  // A score that was cleared in Bracket. Only when the rest of that paper is still
  // there, so an empty or other account never empties the log.
  const now = new Set(answers.map(clientIdOf));
  const papers = new Set(answers.map((a) => String(a.result)));
  const gone = logged.filter((q) => !now.has(q.clientId!) && papers.has(q.clientId!.split("-")[1]));
  const { count: removed } = await db.questionLog.deleteMany({ where: { id: { in: gone.map((q) => q.id) } } });

  await db.bracketConnection.updateMany({ where: { userId }, data: { topicMap, missing: [...missing].sort() } });
  return { added, updated, removed };
}
