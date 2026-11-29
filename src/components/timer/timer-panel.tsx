"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellIcon, PauseIcon, PlayIcon, SkipForwardIcon, SquareIcon } from "lucide-react";
import { useCatalog } from "@/components/catalog-context";
import { SubjectTopicPicker } from "@/components/subject-topic-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { notificationsSupported, requestNotifications, unlockAudio } from "@/lib/alerts";
import { formatClock, MODE_LABELS, PHASE_LABELS, type TimerMode } from "@/lib/timer";
import { ClockDigits } from "./clock-digits";
import { cn } from "@/lib/utils";
import { useTimer } from "./timer-provider";

const LAST_KEY = "study-tracker:last-timer";

interface Settings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  workPeriodsBeforeLongBreak: number;
  countdownMinutes: number;
  autoStartNext: boolean;
}

export interface BlockOption {
  id: string;
  label: string;
  subjectId: string;
  topicId: string | null;
}

function readLast(): { mode?: TimerMode; subjectId?: string; topicId?: string | null } {
  try {
    return JSON.parse(localStorage.getItem(LAST_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function Ring({ progress, tone, children }: { progress: number; tone: "focus" | "break" | "idle"; children: React.ReactNode }) {
  const r = 120;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-80">
      <svg viewBox="0 0 260 260" className="size-full -rotate-90" aria-hidden>
        <circle cx="130" cy="130" r={r} fill="none" strokeWidth="14" className="stroke-muted" />
        <circle
          cx="130"
          cy="130"
          r={r}
          fill="none"
          strokeWidth="14"
          strokeLinecap="butt"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, progress)))}
          className={cn("transition-[stroke-dashoffset] duration-500", tone === "break" ? "stroke-positive" : "stroke-primary")}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function TimerPanel({ settings, blocks, initialBlockId }: { settings: Settings; blocks: BlockOption[]; initialBlockId?: string | null }) {
  const catalog = useCatalog();
  const { view, state, busy, start, control, setTags, requestStop } = useTimer();
  const initialBlock = blocks.find((b) => b.id === initialBlockId);
  const [mode, setMode] = useState<TimerMode>("POMODORO");
  const [tags, setTagsState] = useState<{ subjectId: string; topicId: string | null }>({
    subjectId: initialBlock?.subjectId ?? catalog[0]?.id ?? "",
    topicId: initialBlock?.topicId ?? null,
  });
  const [blockId, setBlockId] = useState<string | null>(initialBlock?.id ?? null);
  const [countdown, setCountdown] = useState(String(settings.countdownMinutes));
  const [permission, setPermission] = useState<string>("unsupported");

  useEffect(() => {
    // Restore the last choice once on the client (localStorage is not available on the server).
    const last = readLast();
    /* eslint-disable react-hooks/set-state-in-effect */
    if (last.mode) setMode(last.mode);
    if (!initialBlock && last.subjectId && catalog.some((s) => s.id === last.subjectId)) {
      setTagsState({ subjectId: last.subjectId, topicId: last.topicId ?? null });
    }
    setPermission(notificationsSupported() ? Notification.permission : "unsupported");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [catalog, initialBlock]);

  async function onStart() {
    unlockAudio();
    localStorage.setItem(LAST_KEY, JSON.stringify({ mode, ...tags }));
    await start({
      mode,
      subjectId: tags.subjectId,
      topicId: tags.topicId,
      studyBlockId: blockId,
      ...(mode === "COUNTDOWN" ? { countdownMinutes: Math.max(1, Number(countdown) || settings.countdownMinutes) } : {}),
    });
  }

  const running = view && state;
  const isBreak = running && view.mode === "POMODORO" && state.phase !== "work";
  const progress = running
    ? state.phaseDurationMs
      ? state.phaseElapsedMs / state.phaseDurationMs
      : (state.activeMs % 3_600_000) / 3_600_000
    : 0;

  return (
    <Card>
      <CardContent className="grid gap-6 py-2 md:grid-cols-2 md:items-center">
        <div>
          <Ring progress={progress} tone={running ? (isBreak ? "break" : "focus") : "idle"}>
            {running ? (
              <>
                <span className="text-base text-muted-foreground">
                  {view.mode === "POMODORO" ? PHASE_LABELS[state.phase] : MODE_LABELS[view.mode]}
                  {state.status === "paused" && " · paused"}
                </span>
                <span className="figures text-[5.5rem] leading-[0.9] sm:text-[6.5rem]" aria-live="off" data-testid="timer-clock">
                  <ClockDigits value={view.mode === "STOPWATCH" ? formatClock(state.activeMs) : formatClock(state.remainingMs ?? 0)} />
                </span>
                <span className="mt-1 text-xs text-muted-foreground">
                  {state.status === "waiting"
                    ? `${PHASE_LABELS[state.phase]} done. Next: ${PHASE_LABELS[state.nextPhase ?? "work"]}`
                    : state.status === "finished"
                      ? "Time's up"
                      : `${Math.round(state.focusedMs / 60000)} min focused`}
                </span>
                {view.mode === "POMODORO" && (
                  <span className="mt-3 flex gap-1.5" aria-label={`Work period ${state.workPeriod} of ${view.config.longEvery}`}>
                    {Array.from({ length: view.config.longEvery }, (_, i) => (
                      <span
                        key={i}
                        className={cn(
                          "size-2 rounded-full",
                          i < state.workPeriod - (state.phase === "work" ? 1 : 0) ? "bg-primary" : i === state.workPeriod - 1 ? "bg-primary/40" : "bg-muted",
                        )}
                      />
                    ))}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="text-base text-muted-foreground">{MODE_LABELS[mode]}</span>
                <span className="figures text-[5.5rem] leading-[0.9] sm:text-[6.5rem]">
                  <ClockDigits value={mode === "POMODORO"
                    ? formatClock(settings.workMinutes * 60_000)
                    : mode === "COUNTDOWN"
                      ? formatClock((Number(countdown) || 0) * 60_000)
                      : "0:00"} />
                </span>
              </>
            )}
          </Ring>
        </div>

        <div className="grid gap-4">
          {running ? (
            <>
              <SubjectTopicPicker
                idPrefix="timer"
                subjectId={view.subjectId ?? ""}
                topicId={view.topicId}
                onChange={(v) => setTags(v)}
                disabled={busy}
              />
              <div className="flex flex-wrap gap-2">
                {state.status === "running" && (
                  <Button size="lg" onClick={() => control("pause")} disabled={busy}>
                    <PauseIcon /> Pause
                  </Button>
                )}
                {state.status === "paused" && (
                  <Button size="lg" onClick={() => control("resume")} disabled={busy}>
                    <PlayIcon /> Resume
                  </Button>
                )}
                {state.status === "waiting" && (
                  <Button size="lg" onClick={() => control("next")} disabled={busy}>
                    <PlayIcon /> Start {PHASE_LABELS[state.nextPhase ?? "work"].toLowerCase()}
                  </Button>
                )}
                {view.mode === "POMODORO" && state.status !== "finished" && (
                  <Button size="lg" variant="outline" onClick={() => control("skip")} disabled={busy}>
                    <SkipForwardIcon /> Skip {state.status === "waiting" ? "" : PHASE_LABELS[state.phase].toLowerCase()}
                  </Button>
                )}
                <Button size="lg" variant="outline" onClick={requestStop} disabled={busy}>
                  <SquareIcon /> Stop
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Started {new Date(view.startedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.{" "}
                {view.mode === "POMODORO" && `${state.pomodorosCompleted} pomodoro${state.pomodorosCompleted === 1 ? "" : "s"} done. `}
                You can close this tab: the timer keeps running and can be stopped on any device.
              </p>
            </>
          ) : (
            <>
              <ToggleGroup
                type="single"
                variant="outline"
                value={mode}
                onValueChange={(v) => v && setMode(v as TimerMode)}
                className="w-full"
                aria-label="Timer mode"
              >
                {(["POMODORO", "STOPWATCH", "COUNTDOWN"] as const).map((m) => (
                  <ToggleGroupItem key={m} value={m} className="flex-1">
                    {MODE_LABELS[m]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {catalog.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Add a subject first on the <Link href="/subjects" className="underline">Subjects</Link> page.
                </p>
              ) : (
                <SubjectTopicPicker idPrefix="timer" subjectId={tags.subjectId} topicId={tags.topicId} onChange={setTagsState} />
              )}
              {blocks.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="timer-block">Study block (optional)</Label>
                  <select
                    id="timer-block"
                    className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                    value={blockId ?? ""}
                    onChange={(e) => {
                      const b = blocks.find((x) => x.id === e.target.value);
                      setBlockId(b?.id ?? null);
                      if (b) setTagsState({ subjectId: b.subjectId, topicId: b.topicId });
                    }}
                  >
                    <option value="">None</option>
                    {blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {mode === "COUNTDOWN" && (
                <div className="space-y-1.5">
                  <Label htmlFor="timer-minutes">Minutes</Label>
                  <Input id="timer-minutes" inputMode="numeric" value={countdown} onChange={(e) => setCountdown(e.target.value)} className="w-28" />
                </div>
              )}
              {mode === "POMODORO" && (
                <p className="text-xs text-muted-foreground">
                  {settings.workMinutes} min focus, {settings.shortBreakMinutes} min breaks, a {settings.longBreakMinutes} min break after{" "}
                  {settings.workPeriodsBeforeLongBreak}. {settings.autoStartNext ? "Phases start automatically." : "You start each phase."}{" "}
                  <Link href="/settings?tab=study" className="underline">
                    Change
                  </Link>
                </p>
              )}
              <Button size="lg" onClick={onStart} disabled={busy || !tags.subjectId}>
                <PlayIcon /> Start
              </Button>
            </>
          )}
          {permission === "default" && (
            <Button
              variant="ghost"
              size="sm"
              className="justify-start text-muted-foreground"
              onClick={async () => setPermission(await requestNotifications())}
            >
              <BellIcon /> Notify me when a phase ends
            </Button>
          )}
          {permission === "denied" && (
            <p className="text-xs text-muted-foreground">Notifications are blocked in your browser settings; you will still hear a chime while this tab is open.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
