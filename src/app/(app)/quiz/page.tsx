import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { AskClaudeForQuiz, PracticeButtons, StartQuizButton } from "@/components/quiz/quiz-actions";
import { QuestionEditor } from "@/components/quiz/question-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <Screen
      title="Quiz"
      detail={`${mcq} multiple choice and ${long} long-answer question${long === 1 ? "" : "s"} in your bank`}
      actions={<AskClaudeForQuiz />}
      aside={
        <Section title="Question bank" note="Every question from your quizzes. Add your own or change any of them." className="max-md:mt-10">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/quiz/bank">Open</Link>
            </Button>
            <QuestionEditor />
          </div>
        </Section>
      }
    >
      <div className="grid gap-10">
        <Section title="Practise now">
          <div className="flex flex-wrap gap-2">
            <PracticeButtons />
          </div>
        </Section>
        <Section title="Your quizzes">
          {quizzes.length === 0 ? (
            <EmptyState title="No quizzes yet" description="Ask Claude for a quiz on your weakest topics, or extract one from a past paper in the Claude inbox." />
          ) : (
            <ul className="rows">
              {quizzes.map((q) => {
                const last = q.attempts[0];
                return (
                  <li key={q.id} className="flex items-center gap-3 py-3">
                    <Link href={`/quiz/${q.id}`} className="group min-w-0 flex-1">
                      <span className="block truncate font-[550] group-hover:underline">{q.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {q._count.items} question{q._count.items === 1 ? "" : "s"}
                        {q.subject && `, ${q.subject.name}`}, {formatDate(q.createdAt, user.timeZone)}
                        {q.origin === "GENERATED" && ", by Claude"}
                      </span>
                    </Link>
                    {last?.status === "MARKED" && (
                      <span className="font-[550]">
                        {last.score}/{last.maxScore}
                      </span>
                    )}
                    {last?.status === "AWAITING_MARKING" && <Badge variant="outline">Marking</Badge>}
                    {last?.status === "IN_PROGRESS" ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/quiz/attempt/${last.id}`}>Continue</Link>
                      </Button>
                    ) : (
                      <StartQuizButton quizId={q.id} label={last ? "Again" : "Start"} variant="outline" size="sm" />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>
    </Screen>
  );
}
