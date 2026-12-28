"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PauseIcon, PlayIcon, SkipForwardIcon, SquareIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock, MODE_LABELS, PHASE_LABELS } from "@/lib/timer";
import { ClockDigits } from "./clock-digits";
import { cn } from "@/lib/utils";
import { useTimer } from "./timer-provider";

/** The running timer, floating over every other page: above the menu on phones, in the corner on wide screens. */
export function MiniPlayer() {
  const { view, state, busy, control, requestStop } = useTimer();
  const pathname = usePathname();
  if (!view || !state || pathname === "/timer") return null;

  const label =
    state.status === "waiting"
      ? `${PHASE_LABELS[state.phase]} done`
      : state.status === "finished"
        ? "Finished"
        : state.status === "paused"
          ? "Paused"
          : view.mode === "POMODORO" && state.phase !== "work"
            ? PHASE_LABELS[state.phase]
            : (view.subject?.name ?? MODE_LABELS[view.mode]);
  const clock = view.mode === "STOPWATCH" ? formatClock(state.activeMs) : formatClock(state.remainingMs ?? 0);

  return (
    <div
      className="arrive fixed right-[22px] bottom-[calc(88px+env(safe-area-inset-bottom))] left-[22px] z-10 flex items-center gap-1 rounded-[20px] bg-field-raised p-1.5 pl-4 text-field-ink shadow-field-float ring-1 ring-field-line md:right-7 md:bottom-7 md:left-auto md:w-[290px]"
      role="region"
      aria-label="Running timer"
    >
      <Link href="/timer" className="flex min-w-0 flex-1 items-baseline gap-2.5 py-1.5">
        <span className={cn("figures text-[22px] leading-none", state.status === "paused" && "text-muted-foreground")}>
          <ClockDigits value={clock} />
        </span>
        <span className="truncate text-xs text-muted-foreground">{label}</span>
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
