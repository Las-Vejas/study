import { describe, expect, it } from "vitest";
import { gradeFor, parseBoundaries, testTotals } from "@/lib/grades";

const boundaries = [
  { grade: "C", minMarks: 30 },
  { grade: "A", minMarks: 50 },
  { grade: "B", minMarks: 40 },
];

describe("grade boundaries", () => {
  it("picks the highest boundary reached", () => {
    expect(gradeFor(55, boundaries)).toBe("A");
    expect(gradeFor(50, boundaries)).toBe("A");
    expect(gradeFor(49, boundaries)).toBe("B");
    expect(gradeFor(10, boundaries)).toBeNull();
  });

  it("ignores malformed boundaries", () => {
    expect(parseBoundaries([{ grade: "A", minMarks: 5 }, { grade: 3 }, null])).toEqual([{ grade: "A", minMarks: 5 }]);
    expect(parseBoundaries("nope")).toEqual([]);
  });
});

describe("test totals", () => {
  const base = { score: null, maxMarks: null, scoreFromQuestions: false, grade: null, gradeBoundaries: boundaries };

  it("uses the entered total", () => {
    const t = testTotals({ ...base, score: 42, maxMarks: 60 }, []);
    expect(t).toMatchObject({ score: 42, maxMarks: 60, percent: 70, grade: "B", hasResult: true });
  });

  it("adds the total up from linked questions", () => {
    const t = testTotals({ ...base, scoreFromQuestions: true, score: 1, maxMarks: 1 }, [
      { marks: 30, scoreGained: 25 },
      { marks: 30, scoreGained: 26 },
    ]);
    expect(t).toMatchObject({ score: 51, maxMarks: 60, percent: 85, grade: "A", questionCount: 2 });
  });

  it("has no result while upcoming", () => {
    expect(testTotals({ ...base, maxMarks: 60 }, [])).toMatchObject({ hasResult: false, percent: null, grade: null });
    expect(testTotals({ ...base, scoreFromQuestions: true }, [])).toMatchObject({ hasResult: false });
  });

  it("lets a grade set by hand win", () => {
    expect(testTotals({ ...base, score: 10, maxMarks: 60, grade: "U" }, []).grade).toBe("U");
  });
});
