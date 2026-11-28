import { describe, expect, it } from "vitest";
import { computeInsights, computeStreak, type InsightQuestion } from "@/lib/insights";

const now = new Date("2026-11-25T12:00:00Z"); // Wednesday
const topics = [
  { id: "t1", number: 1, name: "Units" },
  { id: "t2", number: 2, name: "Kinematics" },
  { id: "t3", number: 3, name: "Dynamics" },
  { id: "t4", number: 4, name: "Forces" },
];
const papers = [{ id: "p1", code: "P1" }, { id: "p2", code: "P2" }];

function q(topicId: string, scoreGained: number, marks: number, daysAgo: number, extra: Partial<InsightQuestion> = {}): InsightQuestion {
  return {
    topicId,
    paperId: null,
    marks,
    scoreGained,
    commandWord: null,
    mistakeType: "NONE",
    createdAt: new Date(now.getTime() - daysAgo * 86_400_000),
    ...extra,
  };
}

describe("computeStreak", () => {
  it("counts consecutive days ending today or yesterday", () => {
    expect(computeStreak(new Set(["2026-11-23", "2026-11-24", "2026-11-25"]), "2026-11-25")).toEqual({ current: 3, longest: 3 });
    expect(computeStreak(new Set(["2026-11-23", "2026-11-24"]), "2026-11-25")).toEqual({ current: 2, longest: 2 });
    expect(computeStreak(new Set(["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-20"]), "2026-11-25")).toEqual({ current: 0, longest: 3 });
    expect(computeStreak(new Set(), "2026-11-25")).toEqual({ current: 0, longest: 0 });
  });
});

describe("computeInsights", () => {
  const questions = [
    q("t1", 1, 4, 0, { commandWord: "Explain", mistakeType: "UNITS", paperId: "p1" }),
    q("t1", 2, 4, 1, { commandWord: "explain", mistakeType: "UNITS", paperId: "p1" }),
    q("t1", 4, 4, 40, { commandWord: "Calculate", paperId: "p2" }),
    q("t1", 4, 4, 41, { mistakeType: "ALGEBRA_ERROR" }),
    q("t2", 4, 4, 2),
    q("t2", 4, 4, 3),
    q("t2", 0, 4, 50),
    q("t2", 1, 4, 51),
    q("t3", 2, 4, 30),
  ];
  const i = computeInsights({ questions, topics, papers, timeZone: "UTC", now });

  it("builds a 12-week trend ending this week", () => {
    expect(i.weeklyTrend).toHaveLength(12);
    // Wed, Tue and Mon of this week: (1 + 2 + 4) / 12.
    expect(i.weeklyTrend[11]).toEqual({ weekStart: "2026-11-23", questions: 3, averagePercent: 58.3 });
    expect(i.weeklyTrend[10].weekStart).toBe("2026-11-16");
    expect(i.weeklyTrend.reduce((a, w) => a + w.questions, 0)).toBe(9);
  });

  it("breaks down mistakes, command words (case-insensitive) and papers", () => {
    expect(i.mistakes).toEqual([
      { type: "UNITS", count: 2, share: 67 },
      { type: "ALGEBRA_ERROR", count: 1, share: 33 },
    ]);
    expect(i.questionsWithoutMistake).toBe(6);
    expect(i.commandWords).toEqual([
      { word: "Explain", questions: 2, averagePercent: 37.5 },
      { word: "Calculate", questions: 1, averagePercent: 100 },
    ]);
    expect(i.papers.map((p) => [p.code, p.averagePercent])).toEqual([["P1", 37.5], ["P2", 100]]);
  });

  it("finds streaks, stale topics and topics getting better or worse", () => {
    expect(i.streak).toMatchObject({ current: 4, longest: 4 });
    expect(i.staleTopics.map((t) => [t.name, t.daysAgo])).toEqual([["Dynamics", 30]]);
    expect(i.neverPractised).toBe(1);
    expect(i.improving.map((t) => [t.name, t.change])).toEqual([["Kinematics", 87.5]]);
    expect(i.slipping.map((t) => [t.name, t.change])).toEqual([["Units", -62.5]]);
  });
});
