// Quiz logic shared by the server and tests: a seeded shuffle so an attempt
// keeps its order, and marking multiple choice answers.

/** Small deterministic PRNG (mulberry32). */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface OrderEntry {
  questionId: string;
  /** Original option indexes in the order they are shown. */
  options: number[];
}

/** The order an attempt shows questions and options in, fixed when it starts. */
export function buildAttemptOrder(
  questions: { id: string; optionCount: number }[],
  opts: { shuffleQuestions: boolean; shuffleOptions: boolean; seed: number },
): OrderEntry[] {
  const random = seededRandom(opts.seed);
  const qs = opts.shuffleQuestions ? shuffle(questions, random) : questions;
  return qs.map((q) => {
    const idx = Array.from({ length: q.optionCount }, (_, i) => i);
    return { questionId: q.id, options: opts.shuffleOptions ? shuffle(idx, random) : idx };
  });
}

/** Maps the option the user picked on screen back to its index in the question. */
export function displayedToOriginal(entry: OrderEntry, displayedIndex: number): number {
  const original = entry.options[displayedIndex];
  if (original === undefined) throw new RangeError("No such option");
  return original;
}

/** Multiple choice: full marks for the right option, nothing otherwise. */
export function markMcq(question: { correctIndex: number | null; marks: number }, choiceIndex: number | null | undefined) {
  if (question.correctIndex === null) throw new Error("This question has no correct option");
  const correct = choiceIndex === question.correctIndex;
  return { correct, score: correct ? question.marks : 0 };
}

export function attemptTotals(answers: { score: number | null }[], questions: { marks: number }[]) {
  return {
    score: answers.reduce((a, x) => a + (x.score ?? 0), 0),
    maxScore: questions.reduce((a, q) => a + q.marks, 0),
    unmarked: answers.filter((a) => a.score === null).length,
  };
}
