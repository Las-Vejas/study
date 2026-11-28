import "server-only";
import { z } from "zod";
import { id, qInt, subjectRef } from "@/lib/schemas/common";
import {
  sessionCreateSchema,
  sessionListSchema,
  sessionUpdateSchema,
  settingsSchema,
  timerEventSchema,
  timerStartSchema,
  timerStopSchema,
  timerTagsSchema,
} from "@/lib/schemas/study";
import { formatClock, MODE_LABELS, PHASE_LABELS } from "@/lib/timer";
import * as sessions from "../services/sessions";
import * as settings from "../services/settings";
import * as stats from "../services/study-stats";
import * as timer from "../services/timer";
import { defineOp } from "./types";

const empty = z.object({});

/** A one-line description of the timer for assistants. */
function describeTimer(t: timer.TimerView | null) {
  if (!t) return { running: false, summary: "No timer is running." };
  const s = t.state;
  const what = [t.subject?.name, t.topic ? `${t.topic.number}. ${t.topic.name}` : null].filter(Boolean).join(" · ");
  const clock =
    t.mode === "STOPWATCH" ? `${formatClock(s.activeMs)} elapsed` : `${formatClock(s.remainingMs ?? 0)} left`;
  const phase = t.mode === "POMODORO" ? `${PHASE_LABELS[s.phase]} ${s.phase === "work" ? `${s.workPeriod}/${t.config.longEvery}` : ""}`.trim() : MODE_LABELS[t.mode];
  return {
    running: true,
    summary: `${phase}, ${s.status}, ${clock}${what ? ` (${what})` : ""}. Focused ${Math.round(s.focusedMs / 60000)} min, ${s.pomodorosCompleted} pomodoro(s).`,
    ...t,
  };
}

export const studyOps = [
  defineOp({
    name: "timer_get",
    title: "Get the timer",
    description:
      "The user's running timer (if any): mode, current phase, status (running, paused, waiting for the next phase, finished), time left, focused time and pomodoros so far. Times are computed from timestamps.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/timer" },
    readOnly: true,
    uses: [timer.getTimer],
    run: (ctx) => timer.getTimer(ctx.user.id),
    toMcp: (r) => describeTimer(r as timer.TimerView | null),
  }),
  defineOp({
    name: "timer_start",
    title: "Start a timer",
    description:
      "Start a Pomodoro, stopwatch or countdown timer tagged with a subject (and optionally a topic and a calendar study block). Durations come from the user's settings. Fails if a timer is already running.",
    scope: "write",
    input: timerStartSchema,
    http: { method: "POST", path: "/api/timer", status: 201 },
    uses: [timer.startTimer],
    run: (ctx, input) => timer.startTimer(ctx.user.id, input),
    toMcp: (r) => describeTimer(r as timer.TimerView),
  }),
  defineOp({
    name: "timer_control",
    title: "Pause, resume or skip",
    description:
      "Control the running timer: pause, resume, skip (end the current phase and go to the next) or next (start the next phase when the timer is waiting after a phase ended).",
    scope: "write",
    input: timerEventSchema,
    http: { method: "POST", path: "/api/timer/events" },
    uses: [timer.timerEvent],
    run: (ctx, input) => timer.timerEvent(ctx.user.id, input),
    toMcp: (r) => describeTimer(r as timer.TimerView),
  }),
  defineOp({
    name: "timer_tag",
    title: "Change the timer's subject or topic",
    description: "Change the subject, topic, study block or note of the running timer. Changing the subject clears the topic unless you give one.",
    scope: "write",
    input: timerTagsSchema,
    http: { method: "PATCH", path: "/api/timer" },
    idempotent: true,
    uses: [timer.updateTimerTags],
    refSubject: async (ctx, input) => (input.subjectId ? null : (await timer.getTimer(ctx.user.id))?.subjectId),
    run: (ctx, input) => timer.updateTimerTags(ctx.user.id, input),
    toMcp: (r) => describeTimer(r as timer.TimerView),
  }),
  defineOp({
    name: "timer_stop",
    title: "Stop the timer",
    description:
      "Stop the running timer and save a study session with the focused time (breaks and pauses excluded) and pomodoros completed. discard: true throws it away instead.",
    scope: "write",
    input: timerStopSchema,
    http: { method: "POST", path: "/api/timer/stop" },
    uses: [timer.stopTimer],
    run: (ctx, input) => timer.stopTimer(ctx.user.id, input),
  }),

  defineOp({
    name: "session_list",
    title: "List study sessions",
    description: "Study sessions (timed or added by hand), newest first, optionally filtered by date range, subject, topic or study block.",
    scope: "read",
    input: sessionListSchema,
    http: { method: "GET", path: "/api/sessions" },
    readOnly: true,
    uses: [sessions.listSessions],
    run: (ctx, input) => sessions.listSessions(ctx.user.id, input),
  }),
  defineOp({
    name: "session_get",
    title: "Get a study session",
    description: "One study session.",
    scope: "read",
    input: z.object({ id: id("Session") }),
    http: { method: "GET", path: "/api/sessions/:id" },
    readOnly: true,
    uses: [sessions.getSession],
    run: (ctx, input) => sessions.getSession(ctx.user.id, input.id),
  }),
  defineOp({
    name: "session_create",
    title: "Add a study session",
    description: "Add a study session by hand (time studied without the timer). focusedMinutes defaults to the whole span.",
    scope: "write",
    input: sessionCreateSchema,
    http: { method: "POST", path: "/api/sessions", status: 201 },
    uses: [sessions.createSession],
    run: (ctx, input) => sessions.createSession(ctx.user.id, input),
  }),
  defineOp({
    name: "session_update",
    title: "Edit a study session",
    description: "Change a study session's subject, topic, study block, times, focused minutes or note.",
    scope: "write",
    input: sessionUpdateSchema,
    http: { method: "PATCH", path: "/api/sessions/:id" },
    idempotent: true,
    uses: [sessions.updateSession],
    refSubject: async (ctx, input) => (input.subjectId ? null : (await sessions.getSession(ctx.user.id, input.id)).subjectId),
    run: (ctx, input) => sessions.updateSession(ctx.user.id, input),
  }),
  defineOp({
    name: "session_delete",
    title: "Delete a study session",
    description: "Permanently delete a study session. Confirm with the user first.",
    scope: "write",
    input: z.object({ id: id("Session") }),
    http: { method: "DELETE", path: "/api/sessions/:id" },
    destructive: true,
    uses: [sessions.deleteSession],
    run: (ctx, input) => sessions.deleteSession(ctx.user.id, input.id),
  }),

  defineOp({
    name: "settings_get",
    title: "Get settings",
    description: "The user's timer durations (Pomodoro work/short/long break, work periods before a long break, auto-start), countdown default, sound and daily study goal in minutes.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/settings" },
    readOnly: true,
    uses: [settings.getSettings],
    run: (ctx) => settings.getSettings(ctx.user.id),
  }),
  defineOp({
    name: "settings_update",
    title: "Update settings",
    description: "Change timer durations, auto-start, sound or the daily study goal. Only the fields you pass are changed.",
    scope: "write",
    input: settingsSchema,
    http: { method: "PATCH", path: "/api/settings" },
    idempotent: true,
    uses: [settings.updateSettings],
    run: (ctx, input) => settings.updateSettings(ctx.user.id, input),
  }),

  defineOp({
    name: "stats_study",
    title: "Study time stats",
    description:
      "Study time today and this week against the daily goal, the study streak (a day with a timed session or a logged question), and time per subject, topic, day and week. Times in seconds.",
    scope: "read",
    input: z.object({ days: qInt(1, 365).optional().describe("Range for per-subject/topic/day totals; default 30"), subjectId: subjectRef.optional() }),
    http: { method: "GET", path: "/api/stats/study" },
    readOnly: true,
    uses: [stats.getStudyStats],
    run: (ctx, input) => stats.getStudyStats(ctx.user, input),
  }),
  defineOp({
    name: "stats_study_vs_results",
    title: "Study time against results",
    description: "For each completed test: minutes studied on its subject in the 14 days before it, next to the percentage and grade.",
    scope: "read",
    input: z.object({ subjectId: subjectRef.optional() }),
    http: { method: "GET", path: "/api/stats/study-vs-results" },
    readOnly: true,
    uses: [stats.getStudyVsResults],
    run: (ctx, input) => stats.getStudyVsResults(ctx.user, input.subjectId),
  }),
  defineOp({
    name: "stats_today",
    title: "Today's study progress",
    description: "Seconds studied today and this week, the daily goal, percentages and the streak.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/stats/today" },
    readOnly: true,
    uses: [stats.getStudyToday, stats.getStreak],
    run: (ctx) => stats.getStudyToday(ctx.user),
  }),
];
