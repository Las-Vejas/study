import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { ScoreChart } from "@/components/dashboard/score-chart";
import { EmptyState } from "@/components/empty-state";
import { NewQuestionButton } from "@/components/question-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WEAK_TOPIC_MIN_QUESTIONS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import type { QuestionSourceValue } from "@/lib/constants";
import { loadStats } from "@/server/data";
import { subjectColour } from "@/lib/subject-colour";

/** Score per topic or subject: the old dashboard, now part of Progress. */
export async function MasterySection({
  user,
  subjects,
  subjectId,
  source,
}: {
  user: { id: string; timeZone: string };
  subjects: { id: string; name: string }[];
  subjectId: string | null;
  source?: QuestionSourceValue | null;
}) {
  const stats = await loadStats(user, subjectId, source ?? null);
  const subjectName = new Map(subjects.map((s) => [s.id, s.name]));

  const chartData = subjectId
    ? stats.topics
        .filter((t) => t.questions > 0)
        .map((t) => ({ label: `${t.number}. ${t.name}`, average: t.averagePercent ?? 0, questions: t.questions }))
    : stats.subjects
        .filter((s) => s.questions > 0)
        .map((s) => ({ label: s.name, average: s.averagePercent ?? 0, questions: s.questions }));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Average score"
          value={formatPercent(stats.overall.averagePercent)}
          hint={stats.overall.marks ? `${stats.overall.gained} of ${stats.overall.marks} marks` : "No questions yet"}
          tone={scoreTone(stats.overall.averagePercent)}
        />
        <StatCard label="Logged this week" value={String(stats.questionsThisWeek)} hint={`Since Monday (${user.timeZone})`} />
        <StatCard label="Questions logged" value={String(stats.overall.questions)} hint="All time" />
      </div>

      {stats.overall.questions === 0 ? (
        <EmptyState
          className="mt-6"
          title="No questions logged yet"
          description="Log your first past paper question to see your scores and weakest topics."
          action={
            <NewQuestionButton defaults={subjectId ? { subjectId } : undefined}>
              <PlusIcon /> Log your first question
            </NewQuestionButton>
          }
        />
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Topics to practise</CardTitle>
              <CardDescription>
                Lowest averages with at least {WEAK_TOPIC_MIN_QUESTIONS} questions logged.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats.weakestTopics.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Log at least {WEAK_TOPIC_MIN_QUESTIONS} questions on a topic to see it here.
                </p>
              ) : (
                <ol className="space-y-3">
                  {stats.weakestTopics.map((t, i) => (
                    <li key={t.topicId}>
                      <Link href={`/topics/${t.topicId}`} className="group flex items-center gap-3">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted figures text-lg">
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium group-hover:underline">
                            {t.number}. {t.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {!subjectId && `${subjectName.get(t.subjectId)} · `}
                            {t.questions} questions
                          </p>
                        </div>
                        <span className={`text-sm font-semibold tabular-nums ${scoreTone(t.averagePercent)}`}>
                          {formatPercent(t.averagePercent)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Average score per {subjectId ? "topic" : "subject"}</CardTitle>
              <CardDescription>Percent of marks gained. Only {subjectId ? "topics" : "subjects"} with logged questions are shown.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScoreChart data={chartData} />
            </CardContent>
          </Card>
        </div>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{subjectId ? "Topics" : "Subjects"}</CardTitle>
          <CardDescription>
            {subjectId ? "Every topic in this subject and how you are doing." : "Choose a subject above to see its topics."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {subjectId ? (
            stats.topics.length === 0 ? (
              <EmptyState
                title="No topics yet"
                description="Add the topics for this subject so you can log questions against them."
                action={
                  <Button asChild>
                    <Link href={`/topics?subject=${subjectId}`}>
                      <PlusIcon /> Add the first topic
                    </Link>
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead className="text-right">Questions</TableHead>
                    <TableHead className="text-right">Average</TableHead>
                    <TableHead className="hidden w-40 sm:table-cell">Progress</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.topics.map((t) => (
                    <TableRow key={t.topicId} className="relative">
                      <TableCell className="text-muted-foreground tabular-nums">{t.number}</TableCell>
                      <TableCell className="max-w-56 whitespace-normal">
                        <Link href={`/topics/${t.topicId}`} className="after:absolute after:inset-0 hover:underline">
                          {t.name}
                        </Link>
                        {t.level && (
                          <Badge variant="outline" className="ml-2 align-middle">
                            {t.level}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{t.questions}</TableCell>
                      <TableCell className={`text-right font-medium tabular-nums ${scoreTone(t.averagePercent)}`}>
                        {formatPercent(t.averagePercent)}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Progress value={t.averagePercent ?? 0} aria-label={`${t.name} average`} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead className="text-right">Questions</TableHead>
                  <TableHead className="text-right">Average</TableHead>
                  <TableHead className="hidden w-40 sm:table-cell">Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.subjects.map((s) => (
                  <TableRow key={s.subjectId} className="relative">
                    <TableCell>
                      <Link href={`/progress?subject=${s.subjectId}`} className="inline-flex items-center gap-2 after:absolute after:inset-0 hover:underline">
                        <span className="size-2.5 rounded-full" style={{ background: subjectColour(s) }} />
                        {s.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{s.questions}</TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${scoreTone(s.averagePercent)}`}>
                      {formatPercent(s.averagePercent)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Progress value={s.averagePercent ?? 0} aria-label={`${s.name} average`} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function StatCard({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className={`figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)] ${tone ?? ""}`}>{value}</CardTitle>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardHeader>
    </Card>
  );
}
