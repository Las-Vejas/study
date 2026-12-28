import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { NewQuestionButton } from "@/components/question-dialog";
import {
  BoundariesEditor,
  TestHeaderActions,
  TestResultForm,
} from "@/components/tests/test-actions";
import { TestFiles } from "@/components/tests/test-files";
import { Badge } from "@/components/ui/badge";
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
  const done = test.status === "completed";
  return (
    <Screen
      title={test.title}
      detail={
        <>
          <span className="md:hidden">{done ? `${formatPercent(test.totals.percent)}${test.totals.grade ? `, grade ${test.totals.grade}` : ""}` : countdown(test.startsAt)}, </span>
          {[test.subject.name, TEST_KIND_LABELS[test.kind], formatDateTime(test.startsAt, user.timeZone), test.location].filter(Boolean).join(", ")}
        </>
      }
      actions={<TestHeaderActions test={plain} />}
      graph={
        <div className="order-last text-right max-md:hidden">
          <p className="figures text-[clamp(40px,6vw,64px)] leading-none">{done ? formatPercent(test.totals.percent) : countdown(test.startsAt)}</p>
          {done && (
            <p className="mt-1.5">
              {test.totals.score}/{test.totals.maxMarks} marks{test.totals.grade && `, grade ${test.totals.grade}`}
            </p>
          )}
        </div>
      }
      aside={
        <div className="grid gap-10 max-md:mt-10">
          {test.papers.length + test.topics.length > 0 && (
            <Section title="Covers">
              <div className="flex flex-wrap gap-1.5">
                {test.papers.map((p) => (
                  <Badge key={p.id} variant="accent">
                    {p.code}
                  </Badge>
                ))}
                {test.topics.map((t) => (
                  <Badge key={t.id} variant="outline" className="max-w-full">
                    <span className="truncate">
                      {t.number}. {t.name}
                    </span>
                  </Badge>
                ))}
              </div>
            </Section>
          )}
          {test.notes && (
            <Section title="Notes">
              <p className="whitespace-pre-wrap text-muted-foreground">{test.notes}</p>
            </Section>
          )}
          <Section title="Grade boundaries" note="Minimum marks for each grade on this test.">
            <BoundariesEditor testId={test.id} initial={parseBoundaries(test.gradeBoundaries)} />
          </Section>
        </div>
      }
    >
      <div className="grid gap-10">
        <Section title="Result" note={done ? undefined : "Adding a result moves the test to completed."}>
          <TestResultForm test={plain} questionCount={test.questionLogs.length} />
        </Section>
        <Section
          title="Questions"
          note="Question logs from this test. They count in your topic stats."
          action={
            <NewQuestionButton size="sm" variant="outline" defaults={{ subjectId: test.subjectId, testId: test.id }}>
              <PlusIcon /> Log a question
            </NewQuestionButton>
          }
        >
          {test.questionLogs.length === 0 ? (
            <p className="text-muted-foreground">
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
                    <TableCell>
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
                      className={`text-right ${scoreTone((q.scoreGained / q.marks) * 100)}`}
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
        </Section>
        <TestFiles testId={test.id} userId={user.id} timeZone={user.timeZone} />
      </div>
    </Screen>
  );
}
