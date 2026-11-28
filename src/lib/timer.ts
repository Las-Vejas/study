// Timer state is never stored as "time left": the server keeps only the mode,
// its settings and a list of timestamped events. Everything else is computed
// here, on the server and in the browser alike, so a timer survives reloads,
// works offline and can be stopped on another device.

export type TimerMode = "POMODORO" | "STOPWATCH" | "COUNTDOWN";
export type TimerEventType = "start" | "pause" | "resume" | "skip" | "next";
export type Phase = "work" | "short_break" | "long_break";

export interface TimerConfig {
  workSec: number;
  shortSec: number;
  longSec: number;
  /** Work periods before a long break. */
  longEvery: number;
  /** Start the next phase automatically when one ends (otherwise the timer waits). */
  autoStart: boolean;
  countdownSec: number;
}

export interface TimerEvent {
  type: TimerEventType;
  /** ISO string or epoch milliseconds. */
  at: string | number;
}

export type TimerStatus = "running" | "paused" | "waiting" | "finished";

export interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  phase: Phase;
  /** 0-based index in the work/break sequence. */
  phaseIndex: number;
  /** Which work period of the current cycle (1..longEvery); pomodoro only. */
  workPeriod: number;
  phaseDurationMs: number | null;
  phaseElapsedMs: number;
  remainingMs: number | null;
  /** Wall-clock time the current phase ends, while running. */
  phaseEndsAt: number | null;
  /** When the timer stopped to wait for the next phase (or finished). */
  waitingSince: number | null;
  /** The phase that starts on "next" while waiting. */
  nextPhase: Phase | null;
  startedAt: number;
  /** Running time, pauses and waiting excluded. */
  activeMs: number;
  /** Work time only: breaks, pauses and waiting excluded. */
  focusedMs: number;
  pomodorosCompleted: number;
}

const ms = (at: string | number) => (typeof at === "number" ? at : new Date(at).getTime());

/** Phase at a given index: work, break, work, break… with a long break after every `longEvery` work periods. */
export function phaseAt(index: number, longEvery: number): Phase {
  if (index % 2 === 0) return "work";
  const workDone = (index + 1) / 2;
  return workDone % Math.max(1, longEvery) === 0 ? "long_break" : "short_break";
}

export function workPeriodAt(index: number, longEvery: number): number {
  const workIndex = Math.floor(index / 2); // 0-based count of work periods before this phase
  return (workIndex % Math.max(1, longEvery)) + 1;
}

function phaseDuration(mode: TimerMode, phase: Phase, c: TimerConfig): number | null {
  if (mode === "STOPWATCH") return null;
  if (mode === "COUNTDOWN") return c.countdownSec * 1000;
  return (phase === "work" ? c.workSec : phase === "short_break" ? c.shortSec : c.longSec) * 1000;
}

export function computeTimerState(
  mode: TimerMode,
  config: TimerConfig,
  events: TimerEvent[],
  now: number | Date,
): TimerState {
  const nowMs = typeof now === "number" ? now : now.getTime();
  const sorted = events.map((e) => ({ type: e.type, at: ms(e.at) })).sort((a, b) => a.at - b.at);
  const start = sorted.find((e) => e.type === "start");
  const startedAt = start?.at ?? nowMs;

  let phaseIndex = 0;
  let phaseElapsed = 0;
  let active = 0;
  let focused = 0;
  let poms = 0;
  let paused = false;
  let waiting = false;
  let finished = false;
  let waitingSince: number | null = null;
  let cursor = startedAt;
  let started = false;

  const phase = () => (mode === "POMODORO" ? phaseAt(phaseIndex, config.longEvery) : "work");

  /** Moves time forward to `to`, completing phases on the way. */
  function advance(to: number) {
    if (!started || paused || waiting || finished || to <= cursor) {
      cursor = Math.max(cursor, to);
      return;
    }
    let left = to - cursor;
    while (left > 0) {
      const p = phase();
      const dur = phaseDuration(mode, p, config);
      const remainingInPhase = dur === null ? Infinity : dur - phaseElapsed;
      if (left < remainingInPhase) {
        phaseElapsed += left;
        active += left;
        if (p === "work") focused += left;
        cursor += left;
        left = 0;
        break;
      }
      // The phase completes inside this stretch of time.
      phaseElapsed += remainingInPhase;
      active += remainingInPhase;
      if (p === "work") focused += remainingInPhase;
      cursor += remainingInPhase;
      left -= remainingInPhase;
      if (mode === "COUNTDOWN") {
        finished = true;
        waitingSince = cursor;
        break;
      }
      if (p === "work") poms += 1;
      if (config.autoStart) {
        phaseIndex += 1;
        phaseElapsed = 0;
      } else {
        waiting = true;
        waitingSince = cursor;
        break;
      }
    }
    cursor = to;
  }

  for (const e of sorted) {
    if (e.type === "start") {
      if (!started) {
        started = true;
        cursor = e.at;
      }
      continue;
    }
    advance(e.at);
    switch (e.type) {
      case "pause":
        if (!waiting && !finished) paused = true;
        break;
      case "resume":
        paused = false;
        cursor = e.at;
        break;
      case "skip":
        if (mode === "POMODORO" && !finished) {
          phaseIndex += 1;
          phaseElapsed = 0;
          waiting = false;
          waitingSince = null;
          cursor = e.at;
        }
        break;
      case "next":
        if (waiting) {
          phaseIndex += 1;
          phaseElapsed = 0;
          waiting = false;
          waitingSince = null;
          cursor = e.at;
        }
        break;
    }
  }
  advance(nowMs);

  const p = phase();
  const dur = phaseDuration(mode, p, config);
  const remaining = dur === null ? null : Math.max(0, dur - phaseElapsed);
  const status: TimerStatus = finished ? "finished" : waiting ? "waiting" : paused ? "paused" : "running";
  return {
    mode,
    status,
    phase: p,
    phaseIndex,
    workPeriod: mode === "POMODORO" ? workPeriodAt(phaseIndex, config.longEvery) : 1,
    phaseDurationMs: dur,
    phaseElapsedMs: phaseElapsed,
    remainingMs: remaining,
    phaseEndsAt: status === "running" && remaining !== null ? nowMs + remaining : null,
    waitingSince,
    nextPhase: waiting ? phaseAt(phaseIndex + 1, config.longEvery) : null,
    startedAt,
    activeMs: active,
    focusedMs: focused,
    pomodorosCompleted: poms,
  };
}

export const PHASE_LABELS: Record<Phase, string> = {
  work: "Focus",
  short_break: "Short break",
  long_break: "Long break",
};

export const MODE_LABELS: Record<TimerMode, string> = {
  POMODORO: "Pomodoro",
  STOPWATCH: "Stopwatch",
  COUNTDOWN: "Timer",
};

/** Which events make sense in a given state; the server refuses the others. */
export function allowedEvents(state: TimerState): TimerEventType[] {
  switch (state.status) {
    case "running":
      return state.mode === "POMODORO" ? ["pause", "skip"] : ["pause"];
    case "paused":
      return state.mode === "POMODORO" ? ["resume", "skip"] : ["resume"];
    case "waiting":
      return ["next", "skip"];
    case "finished":
      return [];
  }
}

export function formatClock(msValue: number): string {
  const total = Math.max(0, Math.round(msValue / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

export function formatDuration(seconds: number): string {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}
