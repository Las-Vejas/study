import { Bars, MeterRows } from "@/components/graphs/charts";
import { Section } from "@/components/section";
import { formatDuration } from "@/lib/timer";
import type { getStudyStats } from "@/server/services/study-stats";
import { PlannedVsActual } from "./planned-vs-actual";

const dayLabel = (key: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

/** Time per week, day, subject and topic, and planned against actual. */
export function StudyTimeSection({
  user,
  stats,
  subjectId,
}: {
  user: { id: string; timeZone: string };
  stats: Awaited<ReturnType<typeof getStudyStats>>;
  subjectId: string | null;
}) {
  const ends = (i: number, n: number) => i === 0 || i === n - 1 || i === Math.floor(n / 2);
  const share = (seconds: number, most: number) => (most ? (seconds / most) * 100 : 0);
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-14">
      <Section title="Each day" note="The last 30 days.">
        <Bars
          label="Study time per day"
          data={stats.daily.map((d, i, all) => ({
            v: d.seconds,
            label: ends(i, all.length) ? dayLabel(d.day) : undefined,
            tip: `${dayLabel(d.day, { weekday: "short", day: "numeric", month: "short" })}: ${formatDuration(d.seconds)}`,
          }))}
        />
      </Section>
      <Section title="Each week" note="The last 12 weeks, Monday to Sunday.">
        <Bars
          label="Study time per week"
          data={stats.weekly.map((w, i, all) => ({
            v: w.seconds,
            label: ends(i, all.length) ? dayLabel(w.week) : undefined,
            tip: `Week of ${dayLabel(w.week)}: ${formatDuration(w.seconds)}`,
          }))}
        />
      </Section>
      <Section title="Subjects" note="The last 30 days.">
        {stats.bySubject.length === 0 ? (
          <p className="text-muted-foreground">No study time logged yet.</p>
        ) : (
          <MeterRows
            rows={stats.bySubject.map((s) => ({ key: s.subjectId, label: s.name, percent: share(s.seconds, stats.bySubject[0].seconds), value: formatDuration(s.seconds) }))}
          />
        )}
      </Section>
      <PlannedVsActual user={user} subjectId={subjectId} />
      <Section title="Topics" note="Sessions with a topic, from the last 30 days." className="lg:col-span-2">
        {stats.byTopic.length === 0 ? (
          <p className="text-muted-foreground">Choose a topic when you start the timer to see this.</p>
        ) : (
          <MeterRows
            rows={stats.byTopic.slice(0, 12).map((t) => ({
              key: t.topicId,
              label: `${t.number}. ${t.name}`,
              percent: share(t.seconds, stats.byTopic[0].seconds),
              value: formatDuration(t.seconds),
            }))}
          />
        )}
      </Section>
    </div>
  );
}
