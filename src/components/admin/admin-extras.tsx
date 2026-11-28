import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration } from "@/lib/timer";
import { adminActivityOverview } from "@/server/services/admin-storage";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

/** Claude inbox activity and study time across the app. */
export async function AdminExtras() {
  const a = await adminActivityOverview();
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Claude inbox</CardTitle>
          <CardDescription>{a.tasks.createdLast30Days} tasks created in the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Waiting" value={a.tasks.waiting} />
          <Stat label="To review" value={a.tasks.needsReview} />
          <Stat label="Done" value={a.tasks.done} />
          <Stat label="Failed" value={a.tasks.failed} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Study time</CardTitle>
          <CardDescription>{a.study.usersStudyingLast7Days} user(s) studied in the last 7 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Last 7 days" value={formatDuration(a.study.secondsLast7Days)} />
          <Stat label="Last 30 days" value={formatDuration(a.study.secondsLast30Days)} />
          <Stat label="Sessions (30 days)" value={a.study.sessionsLast30Days} />
        </CardContent>
      </Card>
    </div>
  );
}
