import { FlameIcon } from "lucide-react";
import { Section } from "@/components/section";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/timer";

export interface TodayProgress {
  todaySeconds: number;
  weekSeconds: number;
  goalMinutes: number;
  weekGoalMinutes: number;
  todayPercent: number;
  weekPercent: number;
  streak: { current: number; longest: number; studiedToday: boolean };
}

function Amount({ label, seconds, goalMinutes, percent }: { label: string; seconds: number; goalMinutes: number; percent: number }) {
  return (
    <div>
      <p className="mb-1.5 flex items-baseline justify-between gap-3">
        <span>{label}</span>
        <span>
          <span className="font-[550]">{formatDuration(seconds)}</span>
          {goalMinutes > 0 && <span className="text-muted-foreground"> of {formatDuration(goalMinutes * 60)}</span>}
        </span>
      </p>
      {goalMinutes > 0 && <Progress value={percent} aria-label={`${label}: goal`} />}
    </div>
  );
}

/** Study time today and this week against the daily goal, and the streak. */
export function GoalSummary({ progress }: { progress: TodayProgress }) {
  const { streak } = progress;
  return (
    <Section title="Study streak">
      <div className="grid gap-4">
        <p className="flex items-baseline gap-2">
          <span className="figures text-[34px] leading-none">{streak.current}</span>
          <span className="text-muted-foreground">
            day{streak.current === 1 ? "" : "s"}, longest {streak.longest}
          </span>
          {streak.current >= 3 && <FlameIcon className="self-center text-primary-text" aria-label="On a streak" />}
        </p>
        <Amount label="Today" seconds={progress.todaySeconds} goalMinutes={progress.goalMinutes} percent={progress.todayPercent} />
        <Amount label="This week" seconds={progress.weekSeconds} goalMinutes={progress.weekGoalMinutes} percent={progress.weekPercent} />
        {!streak.studiedToday && <p className="text-xs text-muted-foreground">Study or log a question today to keep it going.</p>}
      </div>
    </Section>
  );
}
