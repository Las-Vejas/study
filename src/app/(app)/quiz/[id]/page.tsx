import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { StartQuizButton } from "@/components/quiz/quiz-actions";
import { DeleteQuizButton } from "@/components/quiz/delete-quiz-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ORIGIN_LABELS } from "@/lib/schemas/quiz";
import { formatDateTime } from "@/lib/timezone";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getQuiz } from "@/server/services/quiz";
import { stripQuizMarkdown } from "@/components/quiz/quiz-markdown";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizDetail({ params }: PageProps<"/quiz/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const quiz = await getQuiz(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  const marks = quiz.items.reduce((a, i) => a + i.question.marks, 0);
  return (
    <>
      <PageHeader
        title={quiz.title}
        description={`${quiz.items.length} questions · ${marks} marks${quiz.timeLimitMinutes ? ` · ${quiz.timeLimitMinutes} min` : ""}${quiz.subject ? ` · ${quiz.subject.name}` : ""}`}
      >
        <DeleteQuizButton quizId={quiz.id} />
        <StartQuizButton quizId={quiz.id} label="Start quiz" />
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-3">
              {quiz.items.map((i, n) => (
                <li key={i.questionId} className="flex gap-3 text-sm">
                  <span className="w-6 shrink-0 text-muted-foreground tabular-nums">{n + 1}.</span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2">{stripQuizMarkdown(i.question.prompt)}</span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      <Badge variant="outline">{i.question.type === "MCQ" ? "Multiple choice" : "Long answer"}</Badge>
                      <Badge variant="outline">{i.question.topic.name}</Badge>
                      <Badge variant="outline">{ORIGIN_LABELS[i.question.origin]}</Badge>
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Attempts</CardTitle>
          </CardHeader>
          <CardContent>
            {quiz.attempts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not taken yet.</p>
            ) : (
              <ul className="band-list text-sm">
                {quiz.attempts.map((a) => (
                  <li key={a.id}>
                    <Link href={`/quiz/attempt/${a.id}`} className="flex items-center justify-between py-2 hover:underline">
                      <span>{formatDateTime(a.startedAt, user.timeZone)}</span>
                      <span className="tabular-nums">
                        {a.status === "IN_PROGRESS" ? "In progress" : `${a.score ?? 0}/${a.maxScore}`}
                        {a.status === "AWAITING_MARKING" && " (marking)"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
