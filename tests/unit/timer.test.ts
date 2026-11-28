import { describe, expect, it } from "vitest";
import { computeTimerState, phaseAt, type TimerConfig, type TimerEvent } from "@/lib/timer";

const MIN = 60_000;
const T0 = Date.UTC(2026, 10, 2, 9, 0, 0);
const at = (minutes: number) => T0 + minutes * MIN;
const cfg = (over: Partial<TimerConfig> = {}): TimerConfig => ({
  workSec: 25 * 60,
  shortSec: 5 * 60,
  longSec: 15 * 60,
  longEvery: 4,
  autoStart: true,
  countdownSec: 30 * 60,
  ...over,
});
const ev = (type: TimerEvent["type"], minutes: number): TimerEvent => ({ type, at: new Date(at(minutes)).toISOString() });

describe("phase sequence", () => {
  it("alternates work and breaks with a long break after every 4 work periods", () => {
    const seq = Array.from({ length: 9 }, (_, i) => phaseAt(i, 4));
    expect(seq).toEqual(["work", "short_break", "work", "short_break", "work", "short_break", "work", "long_break", "work"]);
  });
});

describe("pomodoro from timestamps", () => {
  it("is in the first work period after 10 minutes", () => {
    const s = computeTimerState("POMODORO", cfg(), [ev("start", 0)], at(10));
    expect(s).toMatchObject({ status: "running", phase: "work", workPeriod: 1, pomodorosCompleted: 0 });
    expect(s.remainingMs).toBe(15 * MIN);
    expect(s.focusedMs).toBe(10 * MIN);
    expect(s.phaseEndsAt).toBe(at(25));
  });

  it("excludes pauses from focused time and shifts the phase end", () => {
    const events = [ev("start", 0), ev("pause", 10), ev("resume", 20)];
    const s = computeTimerState("POMODORO", cfg(), events, at(30));
    expect(s.focusedMs).toBe(20 * MIN);
    expect(s.remainingMs).toBe(5 * MIN);
    const paused = computeTimerState("POMODORO", cfg(), events.slice(0, 2), at(50));
    expect(paused.status).toBe("paused");
    expect(paused.focusedMs).toBe(10 * MIN);
    expect(paused.phaseEndsAt).toBeNull();
  });

  it("goes through several phases while the app was closed (auto-start)", () => {
    // 4 × 25 work + 3 × 5 short = 115 min, then the long break starts.
    const s = computeTimerState("POMODORO", cfg(), [ev("start", 0)], at(120));
    expect(s.phase).toBe("long_break");
    expect(s.pomodorosCompleted).toBe(4);
    expect(s.focusedMs).toBe(100 * MIN);
    expect(s.remainingMs).toBe(10 * MIN);
    // After the long break the next cycle starts again at work period 1.
    const next = computeTimerState("POMODORO", cfg(), [ev("start", 0)], at(131));
    expect(next).toMatchObject({ phase: "work", workPeriod: 1, pomodorosCompleted: 4 });
    expect(next.focusedMs).toBe(101 * MIN);
  });

  it("waits at the end of a phase without auto-start, however long the app was closed", () => {
    const events = [ev("start", 0)];
    const s = computeTimerState("POMODORO", cfg({ autoStart: false }), events, at(300));
    expect(s).toMatchObject({ status: "waiting", phase: "work", nextPhase: "short_break", pomodorosCompleted: 1 });
    expect(s.focusedMs).toBe(25 * MIN);
    expect(s.waitingSince).toBe(at(25));
    const after = computeTimerState("POMODORO", cfg({ autoStart: false }), [...events, ev("next", 300)], at(302));
    expect(after).toMatchObject({ status: "running", phase: "short_break" });
    expect(after.remainingMs).toBe(3 * MIN);
  });

  it("skip ends the current phase early and does not count a pomodoro", () => {
    const s = computeTimerState("POMODORO", cfg(), [ev("start", 0), ev("skip", 10)], at(12));
    expect(s).toMatchObject({ phase: "short_break", pomodorosCompleted: 0 });
    expect(s.focusedMs).toBe(10 * MIN);
    expect(s.remainingMs).toBe(3 * MIN);
  });

  it("uses a custom number of work periods before the long break", () => {
    const s = computeTimerState("POMODORO", cfg({ longEvery: 2 }), [ev("start", 0)], at(25 + 5 + 25 + 1));
    expect(s.phase).toBe("long_break");
  });

  it("ignores event order in storage", () => {
    const events = [ev("resume", 20), ev("start", 0), ev("pause", 10)];
    expect(computeTimerState("POMODORO", cfg(), events, at(30)).focusedMs).toBe(20 * MIN);
  });
});

describe("stopwatch and countdown", () => {
  it("stopwatch counts up minus pauses", () => {
    const s = computeTimerState("STOPWATCH", cfg(), [ev("start", 0), ev("pause", 30), ev("resume", 40)], at(100));
    expect(s.activeMs).toBe(90 * MIN);
    expect(s.focusedMs).toBe(90 * MIN);
    expect(s.remainingMs).toBeNull();
  });

  it("countdown finishes and stops counting", () => {
    const s = computeTimerState("COUNTDOWN", cfg({ countdownSec: 20 * 60 }), [ev("start", 0)], at(60));
    expect(s.status).toBe("finished");
    expect(s.focusedMs).toBe(20 * MIN);
    expect(s.remainingMs).toBe(0);
  });
});
