import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPercent, scoreTone } from "@/lib/format";
import { formatDuration } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { getStudyVsResults } from "@/server/services/study-stats";
import { testProgress } from "@/server/services/tests";
import { TestChart } from "./test-chart";

/** Test results over time, target line and study time before each test. */
export async function TestsSection({ user, subjects, subjectId }: { user: { id: string; timeZone: string }; subjects: { id: string; name: string }[]; subjectId: string | null }) {
  const [series, studyVs] = await Promise.all([testProgress(user.id, subjectId), getStudyVsResults(user, subjectId)]);
  // Colour follows the subject (its place in the alphabetical list), never its rank in the chart.
  const colourIndex = new Map(subjects.map((s, i) => [s.id, i]));
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Test results over time</CardTitle>
          <CardDescription>
            Percentage per test{subjectId ? ". The dashed line is your target; set it on the Subjects page." : ", one line per subject. Choose a subject to see its target."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {series.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No test results yet. <Link className="underline" href="/tests">Add a test</Link> and its result.
            </p>
          ) : (
            <TestChart series={series.map((s) => ({ ...s, colourIndex: colourIndex.get(s.subjectId) ?? 0 }))} />
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Study time against results</CardTitle>
          <CardDescription>Time studied on the test&apos;s subject in the 14 days before each test.</CardDescription>
        </CardHeader>
        <CardContent>
          {studyVs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Appears once you have test results.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="text-right">Studied before</TableHead>
                  <TableHead className="text-right">Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studyVs.map((r) => (
                  <TableRow key={r.testId}>
                    <TableCell className="max-w-48 truncate">
                      <Link className="hover:underline" href={`/tests/${r.testId}`}>
                        {r.title}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(r.date, user.timeZone)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatDuration(r.minutesBefore * 60)}</TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${scoreTone(r.percent)}`}>
                      {formatPercent(r.percent)}
                      {r.grade && ` · ${r.grade}`}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
