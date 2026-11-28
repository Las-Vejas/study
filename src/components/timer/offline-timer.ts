// Timer actions go to the API when online. Offline (or on a network error)
// they are applied to a local copy of the timer, which keeps running from its
// timestamps, and queued with the time they happened. When the queue replays,
// the server checks the version: if the timer was changed on another device in
// the meantime, the server's version wins and the user is told.
import { api } from "@/lib/client-api";
import { queueStore } from "@/lib/idb-queue";
import { enqueue, isNetworkError, newClientId } from "@/lib/offline-client";
import { computeTimerState, formatDuration, type TimerConfig, type TimerEvent, type TimerEventType } from "@/lib/timer";
import type { CatalogSubject } from "@/lib/types";
import type { TimerView } from "@/server/services/timer";
import type { StartInput } from "./timer-provider";

export type OfflineTimerAction =
  | { kind: "start"; input: StartInput }
  | { kind: "event"; type: Exclude<TimerEventType, "start">; expectedVersion?: number }
  | { kind: "tags"; tags: { subjectId?: string; topicId?: string | null; studyBlockId?: string | null }; expectedVersion?: number }
  | { kind: "stop"; note: string | null; discard: boolean; expectedVersion?: number };

export type ActionResult = { kind: "view"; view: TimerView; queued?: boolean } | { kind: "stopped"; message?: string };

export interface OfflineContext {
  settings: { workMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; workPeriodsBeforeLongBreak: number; autoStartNext: boolean; countdownMinutes: number };
  catalog: CatalogSubject[];
}

async function online(action: OfflineTimerAction): Promise<ActionResult> {
  switch (action.kind) {
    case "start":
      return { kind: "view", view: await api<TimerView>("/api/timer", { body: action.input }) };
    case "event":
      return { kind: "view", view: await api<TimerView>("/api/timer/events", { body: { type: action.type, expectedVersion: action.expectedVersion } }) };
    case "tags":
      return { kind: "view", view: await api<TimerView>("/api/timer", { method: "PATCH", body: { ...action.tags, expectedVersion: action.expectedVersion } }) };
    case "stop": {
      const r = await api<{ session: { focusedSeconds: number } | null }>("/api/timer/stop", {
        body: { note: action.note, discard: action.discard, expectedVersion: action.expectedVersion, clientId: newClientId() },
      });
      return { kind: "stopped", message: r.session ? `Saved ${formatDuration(r.session.focusedSeconds)} of study` : "Timer discarded" };
    }
  }
}

function withState(view: TimerView, now: number): TimerView {
  return { ...view, serverNow: new Date(now).toISOString(), state: computeTimerState(view.mode, view.config, view.events, now) };
}

function labels(ctx: OfflineContext, subjectId: string | null, topicId: string | null) {
  const s = ctx.catalog.find((x) => x.id === subjectId);
  const t = s?.topics.find((x) => x.id === topicId);
  return { subject: s ? { id: s.id, name: s.name, colour: s.colour } : null, topic: t ? { id: t.id, number: t.number, name: t.name } : null };
}

/**
 * Applies the action locally and queues it. Only the first queued action of a
 * chain carries the version the device last saw; later ones build on it.
 */
async function offline(action: OfflineTimerAction, view: TimerView | null, offset: number, ctx: OfflineContext): Promise<ActionResult> {
  const now = Date.now() + offset;
  const at = new Date(now).toISOString();
  const chained = (await queueStore().all()).some((w) => w.kind === "timer") || view?.version === 0;
  const version = (v?: number) => (chained ? undefined : v);
  const queue = (url: string, method: "POST" | "PATCH", body: Record<string, unknown>, label: string) =>
    enqueue({ url, method, body: { ...body, clientId: newClientId() }, label, kind: "timer" });

  switch (action.kind) {
    case "start": {
      if (view) throw new Error("A timer is already running. Stop it before starting a new one.");
      const s = ctx.settings;
      const config: TimerConfig = {
        workSec: s.workMinutes * 60,
        shortSec: s.shortBreakMinutes * 60,
        longSec: s.longBreakMinutes * 60,
        longEvery: s.workPeriodsBeforeLongBreak,
        autoStart: s.autoStartNext,
        countdownSec: (action.input.countdownMinutes ?? s.countdownMinutes) * 60,
      };
      const events: TimerEvent[] = [{ type: "start", at }];
      await queue("/api/timer", "POST", { ...action.input, at }, "Start timer");
      const local: TimerView = {
        mode: action.input.mode,
        config,
        events,
        subjectId: action.input.subjectId,
        topicId: action.input.topicId ?? null,
        studyBlockId: action.input.studyBlockId ?? null,
        note: null,
        version: 0,
        startedAt: at,
        updatedAt: at,
        serverNow: at,
        state: computeTimerState(action.input.mode, config, events, now),
        ...labels(ctx, action.input.subjectId, action.input.topicId ?? null),
      };
      return { kind: "view", view: local, queued: true };
    }
    case "event": {
      if (!view) throw new Error("No timer is running");
      await queue("/api/timer/events", "POST", { type: action.type, at, expectedVersion: version(action.expectedVersion) }, "Timer change");
      return { kind: "view", view: withState({ ...view, events: [...view.events, { type: action.type, at }] }, now), queued: true };
    }
    case "tags": {
      if (!view) throw new Error("No timer is running");
      await queue("/api/timer", "PATCH", { ...action.tags, expectedVersion: version(action.expectedVersion) }, "Timer subject");
      const subjectId = action.tags.subjectId ?? view.subjectId;
      const topicId = action.tags.topicId !== undefined ? action.tags.topicId : view.topicId;
      return { kind: "view", view: withState({ ...view, subjectId, topicId, ...labels(ctx, subjectId, topicId) }, now), queued: true };
    }
    case "stop": {
      if (!view) throw new Error("No timer is running");
      await queue("/api/timer/stop", "POST", { note: action.note, discard: action.discard, at, expectedVersion: version(action.expectedVersion) }, "Study session");
      const focused = computeTimerState(view.mode, view.config, view.events, now).focusedMs;
      return { kind: "stopped", message: action.discard ? "Timer discarded" : `Saved ${formatDuration(Math.round(focused / 1000))} offline. It will sync when you're back online.` };
    }
  }
}

export async function offlineAware(action: OfflineTimerAction, view: TimerView | null, offset: number, ctx: OfflineContext): Promise<ActionResult> {
  // While earlier offline changes are still queued, keep queueing so they replay in order.
  const pendingTimer = (await queueStore().all().catch(() => [])).some((w) => w.kind === "timer");
  if (typeof navigator !== "undefined" && navigator.onLine && !pendingTimer) {
    try {
      return await online(action);
    } catch (err) {
      if (!isNetworkError(err)) throw err;
    }
  }
  return offline(action, view, offset, ctx);
}
