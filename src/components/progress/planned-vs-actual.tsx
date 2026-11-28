import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BLOCK_STATUS_LABELS } from "@/lib/calendar-ui";
import { formatDuration } from "@/lib/timer";
import { getPlannedVsActual } from "@/server/services/calendar";

/** Planned vs actual time for past study blocks. */
export async function PlannedVsActualCard({ user, subjectId }: { user: { id: string; timeZone: string }; subjectId: string | null }) {
  const pva = await getPlannedVsActual(user.id, { days: 30, subjectId });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Planned vs actual</CardTitle>
        <CardDescription>Study blocks that ended in the last 30 days, against the time you timed for them.</CardDescription>
      </CardHeader>
      <CardContent>
        {pva.blocks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No past study blocks yet. Plan some on the calendar and start the timer from them.</p>
        ) : (
          <div className="grid gap-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span>
                  {formatDuration(pva.actualSeconds)} studied of {formatDuration(pva.plannedSeconds)} planned
                </span>
                <span className="font-medium tabular-nums">{Math.round(pva.percent ?? 0)}%</span>
              </div>
              <Progress value={Math.min(100, pva.percent ?? 0)} aria-label="Planned vs actual" />
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {(["DONE", "PARTLY_DONE", "SKIPPED"] as const).map((s) => (
                <span key={s}>
                  <span className="font-semibold tabular-nums">{pva.counts[s]}</span> <span className="text-muted-foreground">{BLOCK_STATUS_LABELS[s].toLowerCase()}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
