// Sends timer actions to the API. (Offline support is added on top of this.)
import { api } from "@/lib/client-api";
import { formatDuration, type TimerEventType } from "@/lib/timer";
import type { TimerView } from "@/server/services/timer";
import type { StartInput } from "./timer-provider";

export type OfflineTimerAction =
  | { kind: "start"; input: StartInput }
  | { kind: "event"; type: Exclude<TimerEventType, "start">; expectedVersion?: number }
  | { kind: "tags"; tags: { subjectId?: string; topicId?: string | null; studyBlockId?: string | null }; expectedVersion?: number }
  | { kind: "stop"; note: string | null; discard: boolean; expectedVersion?: number };

export type ActionResult = { kind: "view"; view: TimerView } | { kind: "stopped"; message?: string };

export async function offlineAware(action: OfflineTimerAction, _view: TimerView | null, _offset: number): Promise<ActionResult> {
  switch (action.kind) {
    case "start":
      return { kind: "view", view: await api<TimerView>("/api/timer", { body: action.input }) };
    case "event":
      return {
        kind: "view",
        view: await api<TimerView>("/api/timer/events", { body: { type: action.type, expectedVersion: action.expectedVersion } }),
      };
    case "tags":
      return {
        kind: "view",
        view: await api<TimerView>("/api/timer", { method: "PATCH", body: { ...action.tags, expectedVersion: action.expectedVersion } }),
      };
    case "stop": {
      const r = await api<{ session: { focusedSeconds: number } | null }>("/api/timer/stop", {
        body: { note: action.note, discard: action.discard, expectedVersion: action.expectedVersion },
      });
      return { kind: "stopped", message: r.session ? `Saved ${formatDuration(r.session.focusedSeconds)} of study` : "Timer discarded" };
    }
  }
}
