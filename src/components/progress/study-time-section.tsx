import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/timer";
import { getStudyStats } from "@/server/services/study-stats";
import { StudyBars } from "./study-charts";
import { PlannedVsActualCard } from "./planned-vs-actual";

/** Time per day, week, subject and topic, and planned vs actual. */
export async function StudyTimeSection({ user, subjectId }: { user: { id: string; timeZone: string }; subjectId: string | null }) {
  const stats = await getStudyStats(user, { days: 30, subjectId: subjectId ?? undefined });
  const maxSubject = Math.max(1, ...stats.bySubject.map((s) => s.seconds));
  const maxTopic = Math.max(1, ...stats.byTopic.map((t) => t.seconds));
  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Last 30 days</CardTitle>
            <CardDescription>
              {formatDuration(stats.totalSeconds)} in {stats.sessions} session{stats.sessions === 1 ? "" : "s"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StudyBars unit="day" data={stats.daily.map((d) => ({ key: d.day, seconds: d.seconds }))} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Per week</CardTitle>
            <CardDescription>The last 12 weeks, Monday to Sunday.</CardDescription>
          </CardHeader>
          <CardContent>
            <StudyBars unit="week" data={stats.weekly.map((w) => ({ key: w.week, seconds: w.seconds }))} />
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Per subject</CardTitle>
            <CardDescription>Last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.bySubject.length === 0 ? (
              <p className="text-sm text-muted-foreground">No study time logged yet.</p>
            ) : (
              <ul className="space-y-3">
                {stats.bySubject.map((s) => (
                  <li key={s.subjectId}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{s.name}</span>
                      <span className="tabular-nums text-muted-foreground">{formatDuration(s.seconds)}</span>
                    </div>
                    <Progress value={(s.seconds / maxSubject) * 100} aria-label={`${s.name} study time`} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Per topic</CardTitle>
            <CardDescription>Sessions tagged with a topic, last 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.byTopic.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tag sessions with a topic to see this.</p>
            ) : (
              <ul className="space-y-3">
                {stats.byTopic.slice(0, 12).map((t) => (
                  <li key={t.topicId}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                      <span className="truncate">
                        {t.number}. {t.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">{formatDuration(t.seconds)}</span>
                    </div>
                    <Progress value={(t.seconds / maxTopic) * 100} aria-label={`${t.name} study time`} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
      <PlannedVsActualCard user={user} subjectId={subjectId} />
    </div>
  );
}
