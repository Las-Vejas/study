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
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardDescription>Today</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{formatDuration(progress.todaySeconds)}</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress.todayPercent} aria-label="Today's goal" />
          <p className="mt-2 text-xs text-muted-foreground">
            {progress.goalMinutes ? `Goal ${formatDuration(progress.goalMinutes * 60)}` : "No daily goal set"}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>This week</CardDescription>
          <CardTitle className="text-2xl tabular-nums">{formatDuration(progress.weekSeconds)}</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progress.weekPercent} aria-label="This week's goal" />
          <p className="mt-2 text-xs text-muted-foreground">
            {progress.weekGoalMinutes ? `Goal ${formatDuration(progress.weekGoalMinutes * 60)} (7 × daily)` : "Since Monday"}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Study streak</CardDescription>
          <CardTitle className="flex items-center gap-2 text-2xl tabular-nums">
            {progress.streak.current}
            <span className="text-base font-normal text-muted-foreground">day{progress.streak.current === 1 ? "" : "s"}</span>
            {progress.streak.current >= 3 && <FlameIcon className="size-5 text-amber-500" aria-label="On a streak" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">
            Longest {progress.streak.longest}. A day counts with a timed session or a logged question
            {progress.streak.studiedToday ? "; today counts already." : "."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
