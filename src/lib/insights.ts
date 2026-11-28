import type { MistakeTypeValue } from "./constants";
import { aggregate, percent } from "./stats";
import { dayKey, startOfWeek } from "./timezone";

export interface InsightQuestion {
  topicId: string;
  paperId: string | null;
  marks: number;
  scoreGained: number;
  commandWord: string | null;
  mistakeType: MistakeTypeValue;
  createdAt: Date;
}

export interface Insights {
  totalQuestions: number;
  weeklyTrend: { weekStart: string; questions: number; averagePercent: number | null }[];
  mistakes: { type: MistakeTypeValue; count: number; share: number }[];
  questionsWithoutMistake: number;
  commandWords: { word: string; questions: number; averagePercent: number | null }[];
  papers: { paperId: string; code: string; questions: number; averagePercent: number | null }[];
  streak: { current: number; longest: number; activeDaysLast30: number };
  /** Topics practised before but not in the last `staleAfterDays` days, oldest first. */
  staleTopics: { topicId: string; number: number; name: string; lastLogged: Date; daysAgo: number }[];
  neverPractised: number;
  improving: TopicChange[];
  slipping: TopicChange[];
}

export interface TopicChange {
  topicId: string;
  number: number;
  name: string;
  earlierPercent: number;
  recentPercent: number;
  change: number;
}

const DAY = 24 * 60 * 60 * 1000;

/** Days between two "YYYY-MM-DD" keys (b - a). */
function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);
}

function addDays(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

/** Current and longest run of consecutive days with at least one logged question. */
export function computeStreak(days: Set<string>, today: string): { current: number; longest: number } {
  const sorted = [...days].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  // A streak is still alive if the last practice was today or yesterday.
  let current = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, longest };
}

export function computeInsights(input: {
  questions: InsightQuestion[];
  topics: { id: string; number: number; name: string }[];
  papers: { id: string; code: string }[];
  timeZone: string;
  now?: Date;
  weeks?: number;
  staleAfterDays?: number;
  recentDays?: number;
}): Insights {
  const { questions, topics, papers, timeZone } = input;
  const now = input.now ?? new Date();
  const weeks = input.weeks ?? 12;
  const staleAfterDays = input.staleAfterDays ?? 21;
  const recentDays = input.recentDays ?? 28;

  // Weekly trend: the last `weeks` weeks, oldest first, empty weeks included.
  const thisWeek = startOfWeek(now, timeZone);
  const weekKeys: string[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    // Step back 7 days at a time, re-snapping to Monday so DST changes don't drift.
    const d = startOfWeek(new Date(thisWeek.getTime() - i * 7 * DAY + 12 * 60 * 60 * 1000), timeZone);
    weekKeys.push(dayKey(d, timeZone));
  }
  const byWeek = new Map<string, InsightQuestion[]>();
  for (const q of questions) {
    const key = dayKey(startOfWeek(q.createdAt, timeZone), timeZone);
    byWeek.set(key, [...(byWeek.get(key) ?? []), q]);
  }
  const weeklyTrend = weekKeys.map((weekStart) => {
    const a = aggregate(byWeek.get(weekStart) ?? []);
    return { weekStart, questions: a.questions, averagePercent: a.averagePercent };
  });

  // Mistakes
  const mistakeCounts = new Map<MistakeTypeValue, number>();
  let questionsWithoutMistake = 0;
  for (const q of questions) {
    if (q.mistakeType === "NONE") questionsWithoutMistake++;
    else mistakeCounts.set(q.mistakeType, (mistakeCounts.get(q.mistakeType) ?? 0) + 1);
  }
  const totalMistakes = [...mistakeCounts.values()].reduce((a, b) => a + b, 0);
  const mistakes = [...mistakeCounts.entries()]
    .map(([type, count]) => ({ type, count, share: Math.round((count / totalMistakes) * 100) }))
    .sort((a, b) => b.count - a.count);

  // Command words (case-insensitive, shown with the first spelling seen)
  const words = new Map<string, { word: string; marks: number; gained: number; questions: number }>();
  for (const q of questions) {
    const word = q.commandWord?.trim();
    if (!word) continue;
    const key = word.toLowerCase();
    const w = words.get(key) ?? { word, marks: 0, gained: 0, questions: 0 };
    w.marks += q.marks;
    w.gained += q.scoreGained;
    w.questions++;
    words.set(key, w);
  }
  const commandWords = [...words.values()]
    .map((w) => ({ word: w.word, questions: w.questions, averagePercent: percent(w.gained, w.marks) }))
    .sort((a, b) => b.questions - a.questions || a.word.localeCompare(b.word));

  // Papers
  const paperCode = new Map(papers.map((p) => [p.id, p.code]));
  const byPaper = new Map<string, InsightQuestion[]>();
  for (const q of questions) {
    if (q.paperId && paperCode.has(q.paperId)) byPaper.set(q.paperId, [...(byPaper.get(q.paperId) ?? []), q]);
  }
  const paperStats = [...byPaper.entries()]
    .map(([paperId, qs]) => {
      const a = aggregate(qs);
      return { paperId, code: paperCode.get(paperId)!, questions: a.questions, averagePercent: a.averagePercent };
    })
    .sort((a, b) => a.code.localeCompare(b.code));

  // Streaks
  const today = dayKey(now, timeZone);
  const days = new Set(questions.map((q) => dayKey(q.createdAt, timeZone)));
  const { current, longest } = computeStreak(days, today);
  const activeDaysLast30 = [...days].filter((d) => {
    const diff = daysBetween(d, today);
    return diff >= 0 && diff < 30;
  }).length;

  // Topics not practised recently, and topics getting better or worse.
  const byTopic = new Map<string, InsightQuestion[]>();
  for (const q of questions) byTopic.set(q.topicId, [...(byTopic.get(q.topicId) ?? []), q]);
  const staleTopics: Insights["staleTopics"] = [];
  const changes: TopicChange[] = [];
  const recentCutoff = now.getTime() - recentDays * DAY;
  let neverPractised = 0;
  for (const t of topics) {
    const qs = byTopic.get(t.id);
    if (!qs?.length) {
      neverPractised++;
      continue;
    }
    const last = qs.reduce((m, q) => (q.createdAt > m ? q.createdAt : m), qs[0].createdAt);
    const daysAgo = Math.floor((now.getTime() - last.getTime()) / DAY);
    if (daysAgo >= staleAfterDays) staleTopics.push({ topicId: t.id, number: t.number, name: t.name, lastLogged: last, daysAgo });

    const recent = qs.filter((q) => q.createdAt.getTime() >= recentCutoff);
    const earlier = qs.filter((q) => q.createdAt.getTime() < recentCutoff);
    if (recent.length >= 2 && earlier.length >= 2) {
      const r = aggregate(recent).averagePercent!;
      const e = aggregate(earlier).averagePercent!;
      changes.push({
        topicId: t.id,
        number: t.number,
        name: t.name,
        earlierPercent: e,
        recentPercent: r,
        change: Math.round((r - e) * 10) / 10,
      });
    }
  }
  staleTopics.sort((a, b) => b.daysAgo - a.daysAgo);

  return {
    totalQuestions: questions.length,
    weeklyTrend,
    mistakes,
    questionsWithoutMistake,
    commandWords,
    papers: paperStats,
    streak: { current, longest, activeDaysLast30 },
    staleTopics,
    neverPractised,
    improving: changes.filter((c) => c.change > 0).sort((a, b) => b.change - a.change).slice(0, 3),
    slipping: changes.filter((c) => c.change < 0).sort((a, b) => a.change - b.change).slice(0, 3),
  };
}
