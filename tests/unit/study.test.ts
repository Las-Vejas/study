import { describe, expect, it } from "vitest";
import { blockStatus, dailySeries, goalProgress, missingBlockTime, plannedVsActual, studyStreak } from "@/lib/study";

const sess = (iso: string, minutes: number) => ({ subjectId: "s", topicId: null, startedAt: iso, focusedSeconds: minutes * 60 });

describe("study streak with time zones", () => {
  it("counts consecutive local days, from yesterday if nothing yet today", () => {
    const now = new Date("2026-11-04T08:00:00Z");
    const r = studyStreak(
      {
        sessions: [sess("2026-11-03T10:00:00Z", 30), sess("2026-11-02T10:00:00Z", 30)],
        questions: [{ createdAt: "2026-11-01T10:00:00Z" }],
      },
      "UTC",
      now,
    );
    expect(r).toMatchObject({ current: 3, longest: 3, studiedToday: false });
  });

  it("puts a late-evening session on the right local day", () => {
    // 23:30 in New York on 3 Nov is 04:30 UTC on 4 Nov.
    const activity = { sessions: [sess("2026-11-04T04:30:00Z", 25)], questions: [{ createdAt: "2026-11-02T20:00:00Z" }] };
    const ny = studyStreak(activity, "America/New_York", new Date("2026-11-04T15:00:00Z"));
    expect(ny.current).toBe(2); // 2 and 3 Nov
    const utc = studyStreak(activity, "UTC", new Date("2026-11-04T15:00:00Z"));
    expect(utc.current).toBe(1); // only 4 Nov; 3 Nov has nothing
  });

  it("ignores sessions with no focused time", () => {
    const r = studyStreak({ sessions: [sess("2026-11-04T10:00:00Z", 0)], questions: [] }, "UTC", new Date("2026-11-04T12:00:00Z"));
    expect(r.current).toBe(0);
  });
});

describe("goal progress", () => {
  it("splits today from the rest of the week in the user's zone", () => {
    const now = new Date("2026-11-04T12:00:00Z"); // Wednesday
    const g = goalProgress([sess("2026-11-04T09:00:00Z", 60), sess("2026-11-02T09:00:00Z", 30), sess("2026-11-01T09:00:00Z", 999)], 120, "UTC", now);
    expect(g.todaySeconds).toBe(3600);
    expect(g.weekSeconds).toBe(5400); // Sunday 1 Nov is last week
    expect(g.todayPercent).toBe(50);
  });

  it("builds a daily series oldest first", () => {
    const d = dailySeries([sess("2026-11-04T09:00:00Z", 10)], "UTC", 3, new Date("2026-11-04T12:00:00Z"));
    expect(d).toEqual([
      { day: "2026-11-02", seconds: 0 },
      { day: "2026-11-03", seconds: 0 },
      { day: "2026-11-04", seconds: 600 },
    ]);
  });
});

describe("planned vs actual", () => {
  const now = new Date("2026-11-04T12:00:00Z");
  const block = (startsAt: string, durationMinutes = 60, extra = {}) => ({ startsAt, durationMinutes, proposed: false, manualStatus: null, ...extra });

  it("derives a block's status from linked focused time", () => {
    expect(blockStatus(block("2026-11-04T08:00:00Z"), 55 * 60, now)).toBe("DONE");
    expect(blockStatus(block("2026-11-04T08:00:00Z"), 20 * 60, now)).toBe("PARTLY_DONE");
    expect(blockStatus(block("2026-11-04T08:00:00Z"), 0, now)).toBe("SKIPPED");
    expect(blockStatus(block("2026-11-04T18:00:00Z"), 0, now)).toBe("PLANNED");
    expect(blockStatus(block("2026-11-04T18:00:00Z", 60, { proposed: true }), 0, now)).toBe("PROPOSED");
    expect(blockStatus(block("2026-11-04T08:00:00Z", 60, { manualStatus: "DONE" }), 0, now)).toBe("DONE");
  });

  it("finds the time to log when a block is marked done", () => {
    const at = (iso: string) => new Date(iso);
    expect(missingBlockTime(block("2026-11-04T08:00:00Z", 45), 0, now)).toEqual({
      startedAt: at("2026-11-04T08:00:00Z"),
      endedAt: at("2026-11-04T08:45:00Z"),
      focusedSeconds: 45 * 60,
    });
    // Only the part that wasn't timed.
    expect(missingBlockTime(block("2026-11-04T08:00:00Z", 45), 20 * 60, now)).toMatchObject({ focusedSeconds: 25 * 60, startedAt: at("2026-11-04T08:20:00Z") });
    expect(missingBlockTime(block("2026-11-04T08:00:00Z", 45), 45 * 60, now)).toBeNull();
    // Done early: never logs time in the future.
    expect(missingBlockTime(block("2026-11-04T18:00:00Z", 45), 0, now)).toMatchObject({ startedAt: at("2026-11-04T11:15:00Z"), endedAt: now });
  });

  it("sums only blocks that have ended", () => {
    const blocks = [
      { id: "a", startsAt: "2026-11-04T08:00:00Z", durationMinutes: 60, proposed: false },
      { id: "b", startsAt: "2026-11-04T09:00:00Z", durationMinutes: 30, proposed: false },
      { id: "c", startsAt: "2026-11-04T18:00:00Z", durationMinutes: 60, proposed: false },
      { id: "d", startsAt: "2026-11-04T08:00:00Z", durationMinutes: 60, proposed: true },
    ];
    const r = plannedVsActual(blocks, new Map([["a", 3000], ["c", 600]]), now);
    expect(r).toEqual({ blocks: 2, plannedSeconds: 5400, actualSeconds: 3000, percent: (3000 / 5400) * 100 });
  });
});
