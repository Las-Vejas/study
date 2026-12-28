"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeroText, sheetButton, SheetPage, useSheetControls } from "@las-vejas/field/sheet";
import { BellIcon, PauseIcon, PlayIcon, SkipForwardIcon } from "lucide-react";
import { useCatalog } from "@/components/catalog-context";
import { Section } from "@/components/section";
import { SubjectTopicPicker } from "@/components/subject-topic-picker";
import { Thumb } from "@/components/thumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { notificationsSupported, requestNotifications, unlockAudio } from "@/lib/alerts";
import { formatClock, MODE_LABELS, PHASE_LABELS, type TimerMode } from "@/lib/timer";
import { cn } from "@/lib/utils";
import { ClockDigits } from "./clock-digits";
import { useTimer } from "./timer-provider";

const LAST_KEY = "study-tracker:last-timer";
const NONE = "none";
const MODES = ["POMODORO", "STOPWATCH", "COUNTDOWN"] as const;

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

/** While a timer runs the sheet drops away and only the clock is left. Lifting the sheet shows its settings and today's sessions. */
export function TimerScreen({
  settings,
  blocks,
  initialBlockId,
  aside,
  children,
}: {
  settings: Settings;
  blocks: BlockOption[];
  initialBlockId?: string | null;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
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
  const [lifted, setLifted] = useState(false);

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

  const running = view && state ? { view, state } : null;
  const inFocus = Boolean(running) && !lifted;
  useSheetControls({ focus: inFocus });

  useEffect(() => {
    if (!inFocus) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]")) setLifted(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inFocus]);

  async function onStart() {
    unlockAudio();
    localStorage.setItem(LAST_KEY, JSON.stringify({ mode, ...tags }));
    setLifted(false);
    await start({
      mode,
      subjectId: tags.subjectId,
      topicId: tags.topicId,
      studyBlockId: blockId,
      ...(mode === "COUNTDOWN" ? { countdownMinutes: Math.max(1, Number(countdown) || settings.countdownMinutes) } : {}),
    });
    // The block in the address has done its job.
    if (initialBlockId) router.replace("/timer", { scroll: false });
  }

  const setupClock =
    mode === "POMODORO" ? formatClock(settings.workMinutes * 60_000) : mode === "COUNTDOWN" ? formatClock((Number(countdown) || 0) * 60_000) : "0:00";
  const clock = running ? (running.view.mode === "STOPWATCH" ? formatClock(running.state.activeMs) : formatClock(running.state.remainingMs ?? 0)) : setupClock;
  const subject = running?.view.subject?.name;
  const doing = running
    ? [
        running.view.mode === "POMODORO" && running.state.phase !== "work" ? PHASE_LABELS[running.state.phase] : subject,
        running.state.phase === "work" && running.view.topic?.name,
        running.state.status === "paused" && "paused",
        running.state.status === "finished" && "time's up",
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <SheetPage
      aside={aside}
      hero={
        <HeroText title={running ? clock : setupClock} detail={running ? doing : `${MODE_LABELS[mode]}, breaks and pauses don't count`}>
          {running ? (
            <button type="button" className={sheetButton({ main: true })} onClick={() => setLifted(false)}>
              Show the timer
            </button>
          ) : (
            <button type="button" className={cn(sheetButton({ main: true }), "disabled:opacity-50")} onClick={onStart} disabled={busy || !tags.subjectId}>
              <PlayIcon aria-hidden /> Start
            </button>
          )}
        </HeroText>
      }
      focus={
        running && (
          <>
            <p className="mb-2 text-[18px]">{running.view.mode === "POMODORO" ? PHASE_LABELS[running.state.phase] : MODE_LABELS[running.view.mode]}</p>
            <div
              role="timer"
              data-testid="timer-clock"
              className={cn(
                clock.length > 5 ? "text-[length:min(22cqi,208px,38vh)]" : "text-[length:min(31cqi,208px,38vh)]",
                "leading-[0.95] font-[550] tracking-[-0.04em] whitespace-nowrap",
              )}
            >
              <ClockDigits value={clock} />
            </div>
            <p className="mt-3.5 text-[18px]">
              {running.state.status === "waiting" ? `${PHASE_LABELS[running.state.phase]} done, next is ${PHASE_LABELS[running.state.nextPhase ?? "work"].toLowerCase()}` : doing}
            </p>
            {running.view.mode === "POMODORO" && (
              <div className="mt-5 flex gap-2" role="img" aria-label={`Focus period ${running.state.workPeriod} of ${running.view.config.longEvery}`}>
                {Array.from({ length: running.view.config.longEvery }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "size-2.5 rounded-full",
                      i < running.state.workPeriod - (running.state.phase === "work" ? 1 : 0)
                        ? "bg-field-on-accent"
                        : i === running.state.workPeriod - 1
                          ? "ring-2 ring-field-on-accent ring-inset"
                          : "bg-field-on-accent/20",
                    )}
                  />
                ))}
              </div>
            )}
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {running.view.mode === "POMODORO" && running.state.status !== "finished" && (
                <button type="button" className={sheetButton()} onClick={() => control("skip")} disabled={busy}>
                  <SkipForwardIcon aria-hidden /> Skip
                </button>
              )}
              <button type="button" className={sheetButton()} onClick={requestStop} disabled={busy}>
                Stop
              </button>
              {running.state.status === "running" && (
                <button type="button" className={sheetButton({ main: true })} onClick={() => control("pause")} disabled={busy}>
                  <PauseIcon aria-hidden /> Pause
                </button>
              )}
              {running.state.status === "paused" && (
                <button type="button" className={sheetButton({ main: true })} onClick={() => control("resume")} disabled={busy}>
                  <PlayIcon aria-hidden /> Resume
                </button>
              )}
              {running.state.status === "waiting" && (
                <button type="button" className={sheetButton({ main: true })} onClick={() => control("next")} disabled={busy}>
                  <PlayIcon aria-hidden /> Start {PHASE_LABELS[running.state.nextPhase ?? "work"].toLowerCase()}
                </button>
              )}
            </div>
          </>
        )
      }
      peek={{ label: "Subject and today's sessions", onClick: () => setLifted(true) }}
    >
      <div className="grid gap-9">
        {running ? (
          <Section title="Studying" note="The timer keeps running if you close this page. You can stop it on any device.">
            <SubjectTopicPicker idPrefix="timer" subjectId={running.view.subjectId ?? ""} topicId={running.view.topicId} onChange={(v) => setTags(v)} disabled={busy} />
          </Section>
        ) : (
          <div className="grid gap-5">
            <Thumb current="[aria-checked=true]" role="radiogroup" aria-label="Timer mode" className="flex rounded-xl bg-muted p-1 sm:w-fit">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className="h-9 flex-1 rounded-md px-4 font-[550] text-muted-foreground transition-colors aria-checked:text-foreground"
                >
                  {MODE_LABELS[m]}
                </button>
              ))}
            </Thumb>
            {catalog.length === 0 ? (
              <p className="text-muted-foreground">
                Add a subject first under{" "}
                <Link href="/subjects" className="underline">
                  Subjects
                </Link>
                .
              </p>
            ) : (
              <SubjectTopicPicker idPrefix="timer" subjectId={tags.subjectId} topicId={tags.topicId} onChange={setTagsState} />
            )}
            {blocks.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="timer-block">Study block (optional)</Label>
                <Select
                  value={blockId ?? NONE}
                  onValueChange={(v) => {
                    const b = blocks.find((x) => x.id === v);
                    setBlockId(b?.id ?? null);
                    if (b) setTagsState({ subjectId: b.subjectId, topicId: b.topicId });
                  }}
                >
                  <SelectTrigger id="timer-block" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>None</SelectItem>
                    {blocks.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                {settings.workMinutes} min focus, {settings.shortBreakMinutes} min breaks, and a {settings.longBreakMinutes} min break after{" "}
                {settings.workPeriodsBeforeLongBreak}. {settings.autoStartNext ? "Each part starts by itself." : "You start each part."}{" "}
                <Link href="/settings?tab=study" className="underline">
                  Change
                </Link>
              </p>
            )}
          </div>
        )}
        {permission === "default" && (
          <Button variant="outline" className="justify-self-start" onClick={async () => setPermission(await requestNotifications())}>
            <BellIcon /> Tell me when a part ends
          </Button>
        )}
        {permission === "denied" && (
          <p className="text-xs text-muted-foreground">Notifications are blocked in your browser settings. You still hear a chime while this page is open.</p>
        )}
        {children}
      </div>
    </SheetPage>
  );
}
