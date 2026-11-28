import { describe, expect, it } from "vitest";
import { attemptTotals, buildAttemptOrder, displayedToOriginal, markMcq, seededRandom, shuffle } from "@/lib/quiz";

describe("MCQ marking", () => {
  it("gives full marks only for the right option", () => {
    expect(markMcq({ correctIndex: 2, marks: 1 }, 2)).toEqual({ correct: true, score: 1 });
    expect(markMcq({ correctIndex: 2, marks: 2 }, 0)).toEqual({ correct: false, score: 0 });
    expect(markMcq({ correctIndex: 0, marks: 1 }, null)).toEqual({ correct: false, score: 0 });
  });

  it("refuses a question without a correct option", () => {
    expect(() => markMcq({ correctIndex: null, marks: 1 }, 0)).toThrow();
  });
});

describe("attempt order", () => {
  const qs = [
    { id: "a", optionCount: 4 },
    { id: "b", optionCount: 3 },
    { id: "c", optionCount: 0 },
  ];

  it("is the same for the same seed", () => {
    const o1 = buildAttemptOrder(qs, { shuffleQuestions: true, shuffleOptions: true, seed: 42 });
    const o2 = buildAttemptOrder(qs, { shuffleQuestions: true, shuffleOptions: true, seed: 42 });
    expect(o1).toEqual(o2);
    expect(o1.map((e) => e.questionId).sort()).toEqual(["a", "b", "c"]);
    for (const e of o1) expect([...e.options].sort()).toEqual(Array.from({ length: e.options.length }, (_, i) => i));
  });

  it("keeps the original order when shuffling is off", () => {
    const o = buildAttemptOrder(qs, { shuffleQuestions: false, shuffleOptions: false, seed: 1 });
    expect(o).toEqual([
      { questionId: "a", options: [0, 1, 2, 3] },
      { questionId: "b", options: [0, 1, 2] },
      { questionId: "c", options: [] },
    ]);
  });

  it("maps a shown option back to the original, so shuffled answers mark correctly", () => {
    const entry = { questionId: "a", options: [2, 0, 3, 1] };
    expect(displayedToOriginal(entry, 0)).toBe(2);
    expect(markMcq({ correctIndex: 2, marks: 1 }, displayedToOriginal(entry, 0)).correct).toBe(true);
    expect(() => displayedToOriginal(entry, 9)).toThrow();
  });

  it("shuffle is a permutation", () => {
    const r = seededRandom(7);
    expect(shuffle([1, 2, 3, 4, 5], r).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("attempt totals", () => {
  it("counts unmarked long answers separately", () => {
    expect(attemptTotals([{ score: 1 }, { score: null }, { score: 0 }], [{ marks: 1 }, { marks: 4 }, { marks: 1 }])).toEqual({ score: 1, maxScore: 6, unmarked: 1 });
  });
});
