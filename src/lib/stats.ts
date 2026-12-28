import { WEAK_TOPIC_COUNT, WEAK_TOPIC_MIN_QUESTIONS, type MistakeTypeValue } from "./constants";
import { DEFAULT_TIME_ZONE, startOfWeek } from "./timezone";

export interface StatQuestion {
  subjectId: string;
  topicId: string;
  marks: number;
  scoreGained: number;
  mistakeType: MistakeTypeValue;
  createdAt: Date;
}

export interface StatTopic {
  id: string;
  subjectId: string;
  number: number;
  name: string;
  level?: string | null;
}

export interface StatSubject {
  id: string;
  name: string;
  colour?: string | null;
}

export interface Aggregate {
  questions: number;
  marks: number;
  gained: number;
  /** Percent of marks gained out of marks available, or null when nothing is logged. */
  averagePercent: number | null;
}

export interface TopicStat extends Aggregate {
  topicId: string;
  subjectId: string;
  number: number;
  name: string;
  level: string | null;
}

export interface SubjectStat extends Aggregate {
  subjectId: string;
  name: string;
  colour: string | null;
}

export interface Stats {
  overall: Aggregate;
  questionsThisWeek: number;
  topics: TopicStat[];
  subjects: SubjectStat[];
  weakestTopics: TopicStat[];
}

export function percent(gained: number, marks: number): number | null {
  if (marks <= 0) return null;
  return Math.round((gained / marks) * 1000) / 10; // one decimal place
}

export function aggregate(questions: Pick<StatQuestion, "marks" | "scoreGained">[]): Aggregate {
  let marks = 0;
  let gained = 0;
  for (const q of questions) {
    marks += q.marks;
    gained += q.scoreGained;
  }
  return { questions: questions.length, marks, gained, averagePercent: percent(gained, marks) };
}

export { startOfWeek };

/** Weakest topics: lowest average first, only topics with enough data to be meaningful. */
export function weakestTopics(
  topics: TopicStat[],
  minQuestions = WEAK_TOPIC_MIN_QUESTIONS,
  count = WEAK_TOPIC_COUNT,
): TopicStat[] {
  return topics
    .filter((t) => t.questions >= minQuestions && t.averagePercent !== null)
    .sort((a, b) => a.averagePercent! - b.averagePercent! || a.number - b.number)
    .slice(0, count);
}

/** Most common mistake, ignoring NONE. Ties go to the mistake seen first. */
export function mostCommonMistake(
  questions: Pick<StatQuestion, "mistakeType">[],
): { type: MistakeTypeValue; count: number } | null {
  const counts = new Map<MistakeTypeValue, number>();
  for (const q of questions) {
    if (q.mistakeType === "NONE") continue;
    counts.set(q.mistakeType, (counts.get(q.mistakeType) ?? 0) + 1);
  }
  let best: { type: MistakeTypeValue; count: number } | null = null;
  for (const [type, c] of counts) {
    if (!best || c > best.count) best = { type, count: c };
  }
  return best;
}

/**
 * Compute dashboard stats. Pass a subjectId to limit to one subject,
 * or null for "All subjects".
 */
export function computeStats(input: {
  questions: StatQuestion[];
  topics: StatTopic[];
  subjects: StatSubject[];
  subjectId: string | null;
  now?: Date;
  /** IANA time zone used for "this week" (Monday 00:00 local time). */
  timeZone?: string;
}): Stats {
  const { subjectId } = input;
  const now = input.now ?? new Date();
  const questions = subjectId
    ? input.questions.filter((q) => q.subjectId === subjectId)
    : input.questions;
  const topics = (subjectId ? input.topics.filter((t) => t.subjectId === subjectId) : input.topics)
    .slice()
    .sort((a, b) => a.subjectId.localeCompare(b.subjectId) || a.number - b.number);
  const subjects = subjectId
    ? input.subjects.filter((s) => s.id === subjectId)
    : input.subjects;

  const byTopic = groupBy(questions, (q) => q.topicId);
  const bySubject = groupBy(questions, (q) => q.subjectId);
  const weekStart = startOfWeek(now, input.timeZone ?? DEFAULT_TIME_ZONE).getTime();

  const topicStats: TopicStat[] = topics.map((t) => ({
    topicId: t.id,
    subjectId: t.subjectId,
    number: t.number,
    name: t.name,
    level: t.level ?? null,
    ...aggregate(byTopic.get(t.id) ?? []),
  }));

  const subjectStats: SubjectStat[] = subjects.map((s) => ({
    subjectId: s.id,
    name: s.name,
    colour: s.colour ?? null,
    ...aggregate(bySubject.get(s.id) ?? []),
  }));

  return {
    overall: aggregate(questions),
    questionsThisWeek: questions.filter((q) => q.createdAt.getTime() >= weekStart).length,
    topics: topicStats,
    subjects: subjectStats,
    weakestTopics: weakestTopics(topicStats),
  };
}

export function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}
