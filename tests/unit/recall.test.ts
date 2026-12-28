import { describe, expect, it } from "vitest";
import { addSpan, firstOutside, GAP_MS, inSpans, matchSubject, recallConnectSchema, sessionsFrom } from "@/lib/recall";

const MIN = 60_000;
const T = Date.UTC(2026, 11, 28, 18);
/** One card a minute, each open for 40 seconds. */
const cards = (from: number, n: number) => Array.from({ length: n }, (_, i) => ({ at: T + (from + i) * MIN, ms: 40_000 }));
const late = T + 600 * MIN;

describe("matching Recall folders to subjects", () => {
  const subjects = [
    { id: "bio", name: "Biology", code: "9700" },
    { id: "cs", name: "Computing", code: " 9618 " },
    { id: "maths", name: "Mathematics", code: null },
    { id: "further", name: "Further Mathematics", code: null },
  ];
  it("goes by code first, then by the longest name", () => {
    expect(matchSubject("Computer Science 9618", subjects)).toBe("cs");
    expect(matchSubject("School / Biology", subjects)).toBe("bio");
    expect(matchSubject("Further mathematics: proofs", subjects)).toBe("further");
  });
  it("does not guess from part of a word or number", () => {
    expect(matchSubject("Microbiology", subjects)).toBeNull();
    expect(matchSubject("19700", subjects)).toBeNull();
    expect(matchSubject("test", subjects)).toBeNull();
  });
});

describe("sessions from reviews", () => {
  it("splits at long breaks and counts only the time cards were open", () => {
    const { sessions, doneTo } = sessionsFrom([...cards(1, 6), ...cards(30, 3)], [], late);
    expect(sessions).toEqual([
      { startedAt: new Date(T + MIN - 40_000), endedAt: new Date(T + 6 * MIN), focusedSeconds: 240 },
      { startedAt: new Date(T + 30 * MIN - 40_000), endedAt: new Date(T + 32 * MIN), focusedSeconds: 120 },
    ]);
    expect(doneTo).toBe(late);
  });

  it("leaves a session that may still go on for the next time, whole", () => {
    const all = [...cards(1, 6), ...cards(30, 3)];
    const until = T + 31 * MIN;
    const first = sessionsFrom(all, [], until);
    expect(first.sessions).toHaveLength(1);
    const rest = all.filter((r) => r.at > first.doneTo);
    expect(rest).toEqual(cards(30, 3));
    expect(sessionsFrom(rest, [], late).sessions).toHaveLength(1);
  });

  it("leaves out time that is logged already", () => {
    const { sessions } = sessionsFrom(cards(1, 10), [[T + 5 * MIN, T + 60 * MIN]], late);
    expect(sessions).toEqual([{ startedAt: new Date(T + MIN - 40_000), endedAt: new Date(T + 5 * MIN), focusedSeconds: 200 }]);
    expect(sessionsFrom(cards(1, 10), [[T, T + 60 * MIN]], late).sessions).toEqual([]);
  });

  it("never counts more than the time that passed, and skips very short ones", () => {
    const twoDevices = Array.from({ length: 10 }, (_, i) => ({ at: T + i * 10_000, ms: 60_000 }));
    const [s] = sessionsFrom(twoDevices, [], late).sessions;
    expect(s.focusedSeconds * 1000).toBeLessThanOrEqual(s.endedAt.getTime() - s.startedAt.getTime());
    expect(sessionsFrom([{ at: T, ms: 59_000 }], [], late).sessions).toEqual([]);
    expect(GAP_MS).toBe(10 * MIN);
  });
});

describe("remembering what is logged", () => {
  it("joins spans that touch and keeps gaps", () => {
    expect(addSpan([[10, 20]], [21, 30])).toEqual([[10, 30]]);
    expect(addSpan([[10, 20]], [40, 50])).toEqual([[10, 20], [40, 50]]);
    expect(addSpan([[10, 20], [40, 50]], [5, 45])).toEqual([[5, 50]]);
    expect(addSpan([[10, 20]], [30, 25])).toEqual([[10, 20]]);
  });
  it("finds what is left to log", () => {
    const spans = addSpan([[10, 20]], [40, 50]);
    expect([5, 10, 20, 21, 50].map((t) => inSpans(spans, t))).toEqual([false, true, true, false, true]);
    expect([5, 10, 30, 40].map((t) => firstOutside(spans, t))).toEqual([5, 21, 30, 51]);
    expect(firstOutside([], 7)).toBe(7);
  });
});

it("only takes a Recall token", () => {
  expect(recallConnectSchema.safeParse({ key: `rk_${"a".repeat(32)}` }).data?.past).toBe(false);
  expect(recallConnectSchema.safeParse({ key: `bracket_${"a".repeat(32)}` }).success).toBe(false);
});
