import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { NewQuestionButton } from "@/components/question-dialog";
import {
  BoundariesEditor,
  TestHeaderActions,
  TestResultForm,
} from "@/components/tests/test-actions";
import { TestFiles } from "@/components/tests/test-files";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { countdown, parseBoundaries, TEST_KIND_LABELS } from "@/lib/grades";
import { formatDateTime } from "@/lib/timezone";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getTest } from "@/server/services/tests";

export const metadata: Metadata = { title: "Test" };

export default async function TestPage({ params }: PageProps<"/tests/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const test = await getTest(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  const plain = JSON.parse(JSON.stringify(test));
  return (
    <>
      <PageHeader
        title={test.title}
        description={
          <>
            {test.subject.name} · {TEST_KIND_LABELS[test.kind]} ·{" "}
            {formatDateTime(test.startsAt, user.timeZone)}
            {test.location && ` · ${test.location}`}
          </>
        }
      >
        <TestHeaderActions test={plain} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>
              {test.status === "completed" ? "Result" : "Status"}
            </CardDescription>
            <CardTitle
              className={`figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)] ${scoreTone(test.totals.percent)}`}
            >
              {test.status === "completed"
                ? formatPercent(test.totals.percent)
                : countdown(test.startsAt)}
            </CardTitle>
            {test.status === "completed" && (
              <p className="text-sm text-muted-foreground tabular-nums">
                {test.totals.score}/{test.totals.maxMarks} marks
                {test.totals.grade && ` · grade ${test.totals.grade}`}
              </p>
            )}
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {test.papers.map((p) => (
              <Badge key={p.id} variant="outline">
                {p.code}
              </Badge>
            ))}
            {test.topics.map((t) => (
              <Badge key={t.id} variant="secondary">
                {t.number}. {t.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Result</CardTitle>
            <CardDescription>
              Adding a result moves the test to completed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TestResultForm
              test={plain}
              questionCount={test.questionLogs.length}
            />
          </CardContent>
        </Card>
      </div>

      {test.notes && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Notes</CardTitle>
            <CardDescription className="whitespace-pre-wrap">
              {test.notes}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Questions</CardTitle>
            <CardDescription>
              Question logs from this test. They count in your topic stats as
              &quot;Test&quot;.
            </CardDescription>
            <CardAction>
              <NewQuestionButton
                size="sm"
                variant="outline"
                defaults={{ subjectId: test.subjectId, testId: test.id }}
              >
                <PlusIcon /> Log a question
              </NewQuestionButton>
            </CardAction>
          </CardHeader>
          <CardContent>
            {test.questionLogs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No questions linked yet. Log them here, or let Claude mark the
                test from the Claude inbox.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Q</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Mistake
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {test.questionLogs.map((q) => (
                    <TableRow key={q.id}>
                      <TableCell className="tabular-nums">
                        {q.questionNumber}
                      </TableCell>
                      <TableCell className="max-w-48 truncate">
                        <Link
                          className="hover:underline"
                          href={`/topics/${q.topic.id}`}
                        >
                          {q.topic.number}. {q.topic.name}
                        </Link>
                      </TableCell>
                      <TableCell
                        className={`text-right tabular-nums ${scoreTone((q.scoreGained / q.marks) * 100)}`}
                      >
                        {q.scoreGained}/{q.marks}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {q.mistakeType === "NONE"
                          ? "–"
                          : MISTAKE_LABELS[q.mistakeType]}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Grade boundaries</CardTitle>
            <CardDescription>
              Minimum marks for each grade on this test.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BoundariesEditor
              testId={test.id}
              initial={parseBoundaries(test.gradeBoundaries)}
            />
          </CardContent>
        </Card>
      </div>

      <TestFiles testId={test.id} userId={user.id} timeZone={user.timeZone} />
    </>
  );
}
