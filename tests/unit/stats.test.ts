import { describe, expect, it } from "vitest";
import { aggregate, computeStats, mostCommonMistake, startOfWeek, type StatQuestion } from "@/lib/stats";

const subjects = [
  { id: "phy", name: "Physics", colour: "#2563eb" },
  { id: "bio", name: "Biology", colour: null },
];
const topics = [
  { id: "t1", subjectId: "phy", number: 1, name: "Units" },
  { id: "t2", subjectId: "phy", number: 2, name: "Kinematics" },
  { id: "t3", subjectId: "phy", number: 3, name: "Dynamics" },
  { id: "b1", subjectId: "bio", number: 1, name: "Cells" },
];

// Wednesday 2026-11-25 12:00 UTC; the week started Monday 2026-11-23.
const now = new Date("2026-11-25T12:00:00Z");
const thisWeek = new Date("2026-11-24T09:00:00Z");
const lastWeek = new Date("2026-11-20T09:00:00Z");

function q(topicId: string, subjectId: string, scoreGained: number, marks: number, createdAt = lastWeek, mistakeType: StatQuestion["mistakeType"] = "NONE"): StatQuestion {
  return { topicId, subjectId, scoreGained, marks, createdAt, mistakeType };
}

const questions: StatQuestion[] = [
  q("t1", "phy", 4, 4, thisWeek),
  q("t1", "phy", 2, 4),
  q("t1", "phy", 3, 4),
  q("t2", "phy", 1, 5, thisWeek, "UNITS"),
  q("t2", "phy", 1, 5, lastWeek, "UNITS"),
  q("t2", "phy", 2, 5, lastWeek, "ALGEBRA_ERROR"),
  q("t3", "phy", 0, 2), // only one question: not eligible for "weakest"
  q("b1", "bio", 3, 6, thisWeek),
];

describe("aggregate", () => {
  it("uses marks gained over marks available, not the mean of percentages", () => {
    // 1/1 (100%) and 0/9 (0%) -> 1/10 = 10%, not 50%.
    expect(aggregate([{ scoreGained: 1, marks: 1 }, { scoreGained: 0, marks: 9 }]).averagePercent).toBe(10);
  });
  it("returns null when nothing is logged", () => {
    expect(aggregate([])).toEqual({ questions: 0, marks: 0, gained: 0, averagePercent: null });
  });
});

describe("computeStats", () => {
  it("computes overall, weekly and per-topic numbers for one subject", () => {
    const s = computeStats({ questions, topics, subjects, subjectId: "phy", now });
    expect(s.overall).toEqual({ questions: 7, marks: 29, gained: 13, averagePercent: 44.8 });
    expect(s.questionsThisWeek).toBe(2);
    expect(s.topics.map((t) => [t.number, t.questions, t.averagePercent])).toEqual([
      [1, 3, 75],
      [2, 3, 26.7],
      [3, 1, 0],
    ]);
    expect(s.subjects).toHaveLength(1);
  });

  it("lists weakest topics with at least 3 questions, lowest first", () => {
    const s = computeStats({ questions, topics, subjects, subjectId: "phy", now });
    expect(s.weakestTopics.map((t) => t.name)).toEqual(["Kinematics", "Units"]);
  });

  it("limits the weakest list to 5 topics", () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ id: `x${i}`, subjectId: "phy", number: 10 + i, name: `T${i}` }));
    const qs = many.flatMap((t, i) => [0, 1, 2].map(() => q(t.id, "phy", i, 10)));
    const s = computeStats({ questions: qs, topics: many, subjects, subjectId: "phy", now });
    expect(s.weakestTopics.map((t) => t.name)).toEqual(["T0", "T1", "T2", "T3", "T4"]);
  });

  it("covers every subject in the All subjects view", () => {
    const s = computeStats({ questions, topics, subjects, subjectId: null, now });
    expect(s.overall.questions).toBe(8);
    expect(s.questionsThisWeek).toBe(3);
    expect(s.subjects.map((x) => [x.name, x.averagePercent])).toEqual([
      ["Physics", 44.8],
      ["Biology", 50],
    ]);
  });
});

describe("helpers", () => {
  it("counts this week in the user's time zone", () => {
    // Sunday 20:00 UTC is already Monday 01:30 in Kolkata, so it is "this week" there but not in UTC.
    const sundayNight = [q("t1", "phy", 1, 1, new Date("2026-11-29T20:00:00Z"))];
    const monday = new Date("2026-11-30T06:00:00Z");
    expect(computeStats({ questions: sundayNight, topics, subjects, subjectId: null, now: monday, timeZone: "UTC" }).questionsThisWeek).toBe(0);
    expect(computeStats({ questions: sundayNight, topics, subjects, subjectId: null, now: monday, timeZone: "Asia/Kolkata" }).questionsThisWeek).toBe(1);
  });

  it("startOfWeek is Monday 00:00 UTC by default, also on a Sunday", () => {
    expect(startOfWeek(now).toISOString()).toBe("2026-11-23T00:00:00.000Z");
    expect(startOfWeek(new Date("2026-11-29T23:00:00Z")).toISOString()).toBe("2026-11-23T00:00:00.000Z");
  });
  it("mostCommonMistake ignores NONE", () => {
    expect(mostCommonMistake(questions)).toEqual({ type: "UNITS", count: 2 });
    expect(mostCommonMistake([{ mistakeType: "NONE" }])).toBeNull();
  });
});
