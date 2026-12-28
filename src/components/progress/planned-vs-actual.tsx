import { Section } from "@/components/section";
import { Progress } from "@/components/ui/progress";
import { BLOCK_STATUS_LABELS } from "@/lib/calendar-ui";
import { formatDuration } from "@/lib/timer";
import { getPlannedVsActual } from "@/server/services/calendar";

/** Planned against actual time for past study blocks. */
export async function PlannedVsActual({ user, subjectId }: { user: { id: string; timeZone: string }; subjectId: string | null }) {
  const pva = await getPlannedVsActual(user.id, { days: 30, subjectId });
  return (
    <Section title="Planned and actual" note="Study blocks from the last 30 days, and the time you timed for them.">
      {pva.blocks.length === 0 ? (
        <p className="text-muted-foreground">No past study blocks yet. Plan some on the calendar and start the timer from them.</p>
      ) : (
        <>
          <div className="mb-2 flex justify-between gap-3">
            <span>
              {formatDuration(pva.actualSeconds)} of {formatDuration(pva.plannedSeconds)} planned
            </span>
            <span className="font-[550]">{Math.round(pva.percent ?? 0)}%</span>
          </div>
          <Progress value={pva.percent ?? 0} aria-label="Planned and actual" />
          <p className="mt-3 text-xs text-muted-foreground">
            {(["DONE", "PARTLY_DONE", "SKIPPED"] as const).map((s) => `${pva.counts[s]} ${BLOCK_STATUS_LABELS[s].toLowerCase()}`).join(", ")}
          </p>
        </>
      )}
    </Section>
  );
}
