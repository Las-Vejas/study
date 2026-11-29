"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PauseIcon, PlayIcon, SkipForwardIcon, SquareIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock, MODE_LABELS, PHASE_LABELS } from "@/lib/timer";
import { ClockDigits } from "./clock-digits";
import { cn } from "@/lib/utils";
import { useTimer } from "./timer-provider";

/** Compact timer shown on every page while a timer runs. */
export function MiniPlayer({ className }: { className?: string }) {
  const { view, state, busy, control, requestStop } = useTimer();
  const pathname = usePathname();
  if (!view || !state || pathname === "/timer") return null;

  const isBreak = view.mode === "POMODORO" && state.phase !== "work";
  const label =
    state.status === "waiting"
      ? `${PHASE_LABELS[state.phase]} done`
      : state.status === "finished"
        ? "Finished"
        : view.mode === "POMODORO"
          ? PHASE_LABELS[state.phase]
          : MODE_LABELS[view.mode];
  const clock = view.mode === "STOPWATCH" ? formatClock(state.activeMs) : formatClock(state.remainingMs ?? 0);

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1 rounded-xl bg-card p-2 pl-3 text-card-foreground shadow-lg md:shadow-none",
        isBreak && "bg-[color-mix(in_srgb,var(--positive)_22%,var(--card))]",
        className,
      )}
      role="region"
      aria-label="Running timer"
    >
      <Link href="/timer" className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className={cn("figures text-2xl leading-none", state.status === "paused" && "text-muted-foreground")}>
            <ClockDigits value={clock} />
          </span>
          <span className="truncate text-xs text-muted-foreground">{label}</span>
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {view.subject?.name}
          {view.topic ? ` · ${view.topic.name}` : ""}
        </span>
      </Link>
      {state.status === "running" && (
        <Button size="icon" variant="ghost" aria-label="Pause" disabled={busy} onClick={() => control("pause")}>
          <PauseIcon />
        </Button>
      )}
      {state.status === "paused" && (
        <Button size="icon" variant="ghost" aria-label="Resume" disabled={busy} onClick={() => control("resume")}>
          <PlayIcon />
        </Button>
      )}
      {state.status === "waiting" && (
        <Button size="icon" variant="ghost" aria-label="Start next phase" disabled={busy} onClick={() => control("next")}>
          <SkipForwardIcon />
        </Button>
      )}
      <Button size="icon" variant="ghost" aria-label="Stop" disabled={busy} onClick={requestStop}>
        <SquareIcon />
      </Button>
    </div>
  );
}
