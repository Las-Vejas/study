"use client";

import { refreshIfOnline } from "@/lib/safe-refresh";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { notify, playChime, unlockAudio } from "@/lib/alerts";
import { api, ClientApiError } from "@/lib/client-api";
import { computeTimerState, formatDuration, PHASE_LABELS, type TimerEventType, type TimerState } from "@/lib/timer";
import type { TimerView } from "@/server/services/timer";
import { useCatalog } from "@/components/catalog-context";
import { SyncManager } from "@/components/sync-manager";
import { queueStore } from "@/lib/idb-queue";
import { offlineAware, type OfflineContext, type OfflineTimerAction } from "./offline-timer";

export interface StartInput {
  mode: "POMODORO" | "STOPWATCH" | "COUNTDOWN";
  subjectId: string;
  topicId?: string | null;
  studyBlockId?: string | null;
  countdownMinutes?: number;
}

interface TimerApi {
  view: TimerView | null;
  state: TimerState | null;
  loaded: boolean;
  busy: boolean;
  start: (input: StartInput) => Promise<void>;
  control: (type: Exclude<TimerEventType, "start">) => Promise<void>;
  setTags: (tags: { subjectId?: string; topicId?: string | null; studyBlockId?: string | null }) => Promise<void>;
  requestStop: () => void;
  refresh: () => Promise<void>;
}

const TimerContext = createContext<TimerApi | null>(null);

export function useTimer(): TimerApi {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useTimer must be used inside TimerProvider");
  return ctx;
}

function alertText(prev: TimerState, next: TimerState): [string, string] | null {
  if (next.status === "finished" && prev.status !== "finished") return ["Timer finished", "Your countdown is done."];
  if (next.status === "waiting" && prev.status !== "waiting") {
    return prev.phase === "work" ? ["Focus period done", "Time for a break."] : ["Break over", "Ready for the next focus period?"];
  }
  if (next.phaseIndex !== prev.phaseIndex) {
    return next.phase === "work" ? ["Break over", "Back to focus."] : [`${PHASE_LABELS[next.phase]}`, "Focus period done. Take a break."];
  }
  return null;
}

export function TimerProvider({
  initial,
  settings,
  children,
}: {
  initial: TimerView | null;
  settings: OfflineContext["settings"] & { soundEnabled: boolean };
  children: React.ReactNode;
}) {
  const router = useRouter();
  const catalog = useCatalog();
  const soundEnabled = settings.soundEnabled;
  // The view plus the server clock minus the local clock, so every device computes the same phase.
  const [{ view, offset }, setTimerState] = useState(() => ({
    view: initial,
    offset: initial ? new Date(initial.serverNow).getTime() - Date.now() : 0,
  }));
  const [loaded, setLoaded] = useState(initial !== undefined);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [stopOpen, setStopOpen] = useState(false);
  const [note, setNote] = useState("");
  const lastAction = useRef(0);
  const prevState = useRef<TimerState | null>(null);

  const setView = useCallback((v: TimerView | null) => {
    prevState.current = null;
    setTimerState((prev) => ({ view: v, offset: v ? new Date(v.serverNow).getTime() - Date.now() : prev.offset }));
  }, []);

  const refresh = useCallback(async () => {
    try {
      // Queued offline changes are newer than the server's copy until they sync.
      if ((await queueStore().all().catch(() => [])).some((w) => w.kind === "timer")) return;
      setView(await api<TimerView | null>("/api/timer"));
    } catch {
      // Offline: keep the local copy running.
    } finally {
      setLoaded(true);
    }
  }, [setView]);

  // Pick up changes made on other devices.
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);
    const poll = setInterval(() => document.visibilityState === "visible" && void refresh(), 30_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
      clearInterval(poll);
    };
  }, [refresh]);

  useEffect(() => {
    if (!view) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [view]);

  const state = useMemo(
    () => (view ? computeTimerState(view.mode, view.config, view.events, now + offset) : null),
    [view, now, offset],
  );

  // Phase-end alerts: only for changes caused by time passing, not by a click.
  useEffect(() => {
    if (!state) return;
    const prev = prevState.current;
    prevState.current = state;
    if (!prev || Date.now() - lastAction.current < 1500) return;
    const text = alertText(prev, state);
    if (!text) return;
    if (soundEnabled) playChime();
    void notify(text[0], text[1]);
    toast.info(text[0], { description: text[1] });
  }, [state, soundEnabled]);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ClientApiError && err.status === 409 && err.body && "current" in err.body) {
        setView((err.body.current as TimerView | null) ?? null);
        toast.warning(err.message);
        return;
      }
      if (err instanceof ClientApiError && err.status === 404) {
        setView(null);
        toast.info("The timer was stopped on another device.");
        return;
      }
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    },
    [setView],
  );

  const perform = useCallback(
    async (action: OfflineTimerAction) => {
      lastAction.current = Date.now();
      unlockAudio();
      setBusy(true);
      try {
        const result = await offlineAware(action, view, offset, { settings, catalog });
        if (result.kind === "view") {
          setView(result.view);
          if (result.queued) toast.info("Offline: the timer runs on this device and syncs when you're back online.");
        }
        if (result.kind === "stopped") {
          setView(null);
          if (result.message) toast.success(result.message);
          refreshIfOnline(router);
        }
      } catch (err) {
        handleError(err);
      } finally {
        setBusy(false);
      }
    },
    [view, offset, settings, catalog, setView, handleError, router],
  );

  const apiValue: TimerApi = {
    view,
    state,
    loaded,
    busy,
    start: (input) => perform({ kind: "start", input }),
    control: (type) => perform({ kind: "event", type, expectedVersion: view?.version }),
    setTags: (tags) => perform({ kind: "tags", tags, expectedVersion: view?.version }),
    requestStop: () => {
      setNote(view?.note ?? "");
      setStopOpen(true);
    },
    refresh,
  };

  async function finish(discard: boolean) {
    setStopOpen(false);
    await perform({ kind: "stop", note: note.trim() || null, discard, expectedVersion: view?.version });
  }

  return (
    <TimerContext.Provider value={apiValue}>
      {children}
      <SyncManager onSynced={refresh} onTimerConflict={refresh} />
      <Dialog open={stopOpen} onOpenChange={setStopOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Stop the timer?</DialogTitle>
            <DialogDescription>
              {state && view
                ? `${formatDuration(Math.round(state.focusedMs / 1000))} focused on ${view.subject?.name ?? "your subject"}${
                    view.mode === "POMODORO" ? `, ${state.pomodorosCompleted} pomodoro${state.pomodorosCompleted === 1 ? "" : "s"}` : ""
                  }. Breaks and pauses are not counted.`
                : null}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="stop-note">Note (optional)</Label>
            <Textarea id="stop-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you cover?" rows={3} />
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button variant="ghost" className="text-destructive" onClick={() => finish(true)}>
              Discard
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStopOpen(false)}>
                Keep going
              </Button>
              <Button onClick={() => finish(false)}>Save session</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TimerContext.Provider>
  );
}
