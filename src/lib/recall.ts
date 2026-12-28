// Turning flashcard reviews from Recall into study sessions. Pure functions; the
// syncing is in src/server/services/recall.ts.
import { z } from "zod";

export const RECALL_KEY = /^rk_[A-Za-z0-9_-]{20,100}$/;
export const recallConnectSchema = z.object({
  key: z.string().trim().regex(RECALL_KEY, "That is not a Recall API token. It starts with rk_"),
  past: z.boolean().default(false).describe("Also log the last 30 days"),
});
export const recallFoldersSchema = z.object({
  folders: z
    .record(z.string().max(30), z.string().max(50).nullable())
    .describe("Folder key from settings_recall_get → subject id, or null to not log that folder. Folders left out stay as they are."),
});

/** Recall's /api/stats/time. Unknown keys are ignored, so Recall can add to it. */
export const recallTimeSchema = z.object({
  username: z.string(),
  decks: z.array(z.object({ id: z.number().int(), name: z.string(), folder: z.object({ id: z.number().int(), path: z.string() }).nullable() })),
  /** [answered at, milliseconds the card was open, deck id], oldest first. */
  reviews: z.array(z.tuple([z.number().int(), z.number().min(0), z.number().int()])),
});
export type RecallTime = z.output<typeof recallTimeSchema>;

/** A longer break between two cards starts a new session, and a session is over once it has been this quiet. */
export const GAP_MS = 10 * 60_000;
const SHORTEST_SECONDS = 60;

/** Where a deck's subject is chosen: its folder, or the deck itself when it has none. */
export const folderOf = (d: RecallTime["decks"][number]) => (d.folder ? { key: `f${d.folder.id}`, name: d.folder.path } : { key: `d${d.id}`, name: d.name });

const words = (s: string) => ` ${s.toLowerCase().replace(/&/g, "and").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

/** The subject a folder is about: by syllabus code ("Biology 9700"), otherwise by the longest subject name in it. */
export function matchSubject(name: string, subjects: { id: string; name: string; code: string | null }[]): string | null {
  const text = words(name);
  const byCode = subjects.find((s) => s.code?.trim() && text.includes(words(s.code)));
  if (byCode) return byCode.id;
  const named = subjects.filter((s) => words(s.name).trim() && text.includes(words(s.name)));
  return named.sort((a, b) => b.name.length - a.name.length)[0]?.id ?? null;
}

/** A stretch of time that was dealt with, both ends included. */
export type Span = [from: number, to: number];

export const inSpans = (spans: Span[], at: number) => spans.some(([from, to]) => from <= at && at <= to);

/** The spans with one more, in order, and joined where they touch. */
export function addSpan(spans: Span[], span: Span): Span[] {
  if (span[1] < span[0]) return spans;
  const joined: Span[] = [];
  for (const [from, to] of [...spans, span].sort((a, b) => a[0] - b[0])) {
    const last = joined.at(-1);
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to);
    else joined.push([from, to]);
  }
  return joined;
}

/** The first moment from `at` on that is in none of the (ordered) spans. */
export const firstOutside = (spans: Span[], at: number) => spans.reduce((t, [from, to]) => (from <= t && t <= to ? to + 1 : t), at);

export interface RecallSession {
  startedAt: Date;
  endedAt: Date;
  focusedSeconds: number;
}

/**
 * The finished sessions in one subject's reviews (oldest first). `until` is the time
 * up to which everything is known; a session that goes on after it waits for the next
 * sync. `doneTo` is where that one starts from. Cards answered during `busy` times are
 * left out, because that time is logged already.
 */
export function sessionsFrom(reviews: { at: number; ms: number }[], busy: [number, number][], until: number): { sessions: RecallSession[]; doneTo: number } {
  const groups: { at: number; ms: number }[][] = [];
  for (const r of reviews) {
    const start = r.at - r.ms;
    if (busy.some(([from, to]) => start < to && r.at > from)) continue;
    const group = groups.at(-1);
    if (group && start - group.at(-1)!.at <= GAP_MS) group.push(r);
    else groups.push([r]);
  }
  const open = groups.findIndex((g) => g.at(-1)!.at > until);
  const sessions = (open < 0 ? groups : groups.slice(0, open)).flatMap((g) => {
    // Two devices at once must not count the same minute twice.
    const ms = g.reduce((sum, r, i) => sum + (i ? Math.min(r.ms, r.at - g[i - 1].at) : r.ms), 0);
    const focusedSeconds = Math.round(ms / 1000);
    if (focusedSeconds < SHORTEST_SECONDS) return [];
    return [{ startedAt: new Date(g[0].at - g[0].ms), endedAt: new Date(g.at(-1)!.at), focusedSeconds }];
  });
  return { sessions, doneTo: open < 0 ? until : Math.min(until, groups[open][0].at - 1) };
}
