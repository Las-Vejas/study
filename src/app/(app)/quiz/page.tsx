import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { AskClaudeForQuiz, PracticeButtons, StartQuizButton } from "@/components/quiz/quiz-actions";
import { QuestionEditor } from "@/components/quiz/question-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/timezone";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { listQuizzes } from "@/server/services/quiz";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage() {
  const user = await requireUser();
  const [quizzes, bank] = await Promise.all([
    listQuizzes(user.id),
    db.quizQuestion.groupBy({ by: ["type"], where: { userId: user.id, archivedAt: null }, _count: true }),
  ]);
  const mcq = bank.find((b) => b.type === "MCQ")?._count ?? 0;
  const long = bank.find((b) => b.type === "LONG")?._count ?? 0;
  return (
    <>
      <PageHeader title="Quiz" description="Practise with multiple choice and long-answer questions. Claude writes quizzes for you and marks long answers.">
        <AskClaudeForQuiz />
      </PageHeader>
      <div className="mb-6 flex flex-wrap gap-2">
        <PracticeButtons />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Your quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            {quizzes.length === 0 ? (
              <EmptyState title="No quizzes yet" description="Ask Claude for a quiz on your weakest topics, or extract one from a past paper in the Claude inbox." />
            ) : (
              <ul className="band-list">
                {quizzes.map((q) => {
                  const last = q.attempts[0];
                  return (
                    <li key={q.id} className="flex items-center gap-3 py-3">
                      <Link href={`/quiz/${q.id}`} className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium hover:underline">{q.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {q._count.items} question{q._count.items === 1 ? "" : "s"}
                          {q.subject && ` · ${q.subject.name}`} · {formatDate(q.createdAt, user.timeZone)}
                          {q.origin === "GENERATED" && " · by Claude"}
                        </span>
                      </Link>
                      {last?.status === "MARKED" && (
                        <Badge variant="secondary" className="tabular-nums">
                          {last.score}/{last.maxScore}
                        </Badge>
                      )}
                      {last?.status === "AWAITING_MARKING" && <Badge variant="outline">Marking</Badge>}
                      {last?.status === "IN_PROGRESS" ? (
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/quiz/attempt/${last.id}`}>Continue</Link>
                        </Button>
                      ) : (
                        <StartQuizButton quizId={q.id} label={last ? "Again" : "Start"} />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Question bank</CardTitle>
            <CardDescription>
              {mcq} multiple choice · {long} long answer
            </CardDescription>
            <CardAction>
              <Button asChild size="sm" variant="outline">
                <Link href="/quiz/bank">Open</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <QuestionEditor />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
