// Test totals and grades. A test's total is either entered directly or added
// up from the question logs linked to it; the grade comes from the test's own
// boundaries (in marks) unless one is set by hand.

export interface GradeBoundary {
  grade: string;
  minMarks: number;
}

export interface TestLike {
  score: number | null;
  maxMarks: number | null;
  scoreFromQuestions: boolean;
  grade: string | null;
  gradeBoundaries: unknown;
}

export function parseBoundaries(value: unknown): GradeBoundary[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is GradeBoundary => !!b && typeof b.grade === "string" && typeof b.minMarks === "number")
    .sort((a, b) => b.minMarks - a.minMarks);
}

/** The best grade whose boundary the score reaches, or null below every boundary. */
export function gradeFor(score: number, boundaries: GradeBoundary[]): string | null {
  for (const b of [...boundaries].sort((x, y) => y.minMarks - x.minMarks)) if (score >= b.minMarks) return b.grade;
  return null;
}

export function testTotals(test: TestLike, questions: { marks: number; scoreGained: number }[]) {
  const fromQuestions = test.scoreFromQuestions;
  const score = fromQuestions ? questions.reduce((a, q) => a + q.scoreGained, 0) : test.score;
  const maxMarks = fromQuestions ? questions.reduce((a, q) => a + q.marks, 0) : test.maxMarks;
  const hasResult = fromQuestions ? questions.length > 0 : score !== null;
  const percent = hasResult && score !== null && maxMarks ? (score / maxMarks) * 100 : null;
  const boundaries = parseBoundaries(test.gradeBoundaries);
  const computedGrade = hasResult && score !== null && boundaries.length ? gradeFor(score, boundaries) : null;
  return {
    score: hasResult ? score : null,
    maxMarks: maxMarks ?? null,
    percent,
    grade: test.grade ?? computedGrade,
    computedGrade,
    hasResult,
    questionCount: questions.length,
  };
}

export const TEST_KINDS = ["SCHOOL_TEST", "MOCK", "EXAM", "PAST_PAPER"] as const;
export type TestKindValue = (typeof TEST_KINDS)[number];
export const TEST_KIND_LABELS: Record<TestKindValue, string> = {
  SCHOOL_TEST: "School test",
  MOCK: "Mock",
  EXAM: "Real exam",
  PAST_PAPER: "Self-set past paper",
};

/** "in 3 days", "tomorrow", "today", "2 days ago". */
export function countdown(target: Date | string, now = new Date()): string {
  const days = Math.round((new Date(target).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400_000);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}
