import Link from "next/link";
import { Section } from "@/components/section";
import { formatPercent, scoreTone } from "@/lib/format";
import { formatDuration } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { getStudyVsResults } from "@/server/services/study-stats";
import type { testProgress } from "@/server/services/tests";
import { TestChart } from "./test-chart";

/** Test results over time, the target line, and study time before each test. */
export async function TestsSection({
  user,
  series,
  subjectId,
}: {
  user: { id: string; timeZone: string };
  series: Awaited<ReturnType<typeof testProgress>>;
  subjectId: string | null;
}) {
  const studyVs = await getStudyVsResults(user, subjectId);
  return (
    <div className="grid gap-10">
      <Section title="Results over time" note={subjectId ? "The dashed line is your target. Set it under Subjects." : "One line per subject. Choose one to see its target."}>
        {series.length === 0 ? (
          <p className="text-muted-foreground">
            No test results yet.{" "}
            <Link className="underline" href="/tests">
              Add a test
            </Link>{" "}
            and its result.
          </p>
        ) : (
          <TestChart series={series} />
        )}
      </Section>
      <Section title="Study time before each test" note="Time on the test's subject in the 14 days before it.">
        {studyVs.length === 0 ? (
          <p className="text-muted-foreground">Appears once you have test results.</p>
        ) : (
          <ul className="rows">
            {studyVs.map((r) => (
              <li key={r.testId}>
                <Link href={`/tests/${r.testId}`} className="group flex items-center gap-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-[550] group-hover:underline">{r.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {r.subject}, {formatDate(r.date, user.timeZone)}
                    </span>
                  </span>
                  <span className="text-muted-foreground">{formatDuration(r.minutesBefore * 60)}</span>
                  <span className={`w-20 text-right font-[550] ${scoreTone(r.percent)}`}>
                    {formatPercent(r.percent)}
                    {r.grade && ` ${r.grade}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
