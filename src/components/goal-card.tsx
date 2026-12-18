import { FlameIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

/** Study time today and this week against the daily goal, and the streak. */
export function GoalCards({ progress }: { progress: TodayProgress }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4">
      <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(5)]">
        <CardHeader>
          <CardDescription>Today</CardDescription>
          <CardTitle className="figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">{formatDuration(progress.todaySeconds)}</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress.todayPercent} aria-label="Today's goal" />
          <p className="mt-3 text-xs text-muted-foreground sm:text-sm">
            {progress.goalMinutes ? `Goal ${formatDuration(progress.goalMinutes * 60)}` : "No daily goal set"}
          </p>
        </CardContent>
      </Card>
      <Card className="[--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(5)]">
        <CardHeader>
          <CardDescription>This week</CardDescription>
          <CardTitle className="figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">{formatDuration(progress.weekSeconds)}</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress.weekPercent} aria-label="This week's goal" />
          <p className="mt-3 text-xs text-muted-foreground sm:text-sm">
            {progress.weekGoalMinutes ? `Goal ${formatDuration(progress.weekGoalMinutes * 60)} (7 × daily)` : "Since Monday"}
          </p>
        </CardContent>
      </Card>
      <Card className="col-span-2 [--card-spacing:--spacing(4)] sm:col-span-1 sm:[--card-spacing:--spacing(5)]">
        <CardHeader>
          <CardDescription>Study streak</CardDescription>
          <CardTitle className="flex items-center gap-2 figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">
            {progress.streak.current}
            <span className="font-sans text-base font-normal tracking-normal text-muted-foreground">day{progress.streak.current === 1 ? "" : "s"}</span>
            {progress.streak.current >= 3 && <FlameIcon className="size-6 text-primary-text" aria-label="On a streak" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Longest {progress.streak.longest}. A day counts with a timed session or a logged question
            {progress.streak.studiedToday ? "; today counts already." : "."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
