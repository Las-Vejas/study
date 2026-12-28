import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StartQuizButton } from "@/components/quiz/quiz-actions";
import { DeleteQuizButton } from "@/components/quiz/delete-quiz-button";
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
    <Screen
      title={quiz.title}
      detail={[`${quiz.items.length} questions`, `${marks} marks`, quiz.timeLimitMinutes && `${quiz.timeLimitMinutes} min`, quiz.subject?.name].filter(Boolean).join(", ")}
      actions={
        <>
          <StartQuizButton quizId={quiz.id} label="Start quiz" />
          <DeleteQuizButton quizId={quiz.id} />
        </>
      }
      aside={
        <Section title="Attempts" className="max-md:mt-10">
          {quiz.attempts.length === 0 ? (
            <p className="text-muted-foreground">Not taken yet.</p>
          ) : (
            <ul className="rows">
              {quiz.attempts.map((a) => (
                <li key={a.id}>
                  <Link href={`/quiz/attempt/${a.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:underline">
                    <span>{formatDateTime(a.startedAt, user.timeZone)}</span>
                    <span className="font-[550]">
                      {a.status === "IN_PROGRESS" ? "In progress" : `${a.score ?? 0}/${a.maxScore}`}
                      {a.status === "AWAITING_MARKING" && " (marking)"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      }
    >
      <Section title="Questions">
        <ol className="rows">
          {quiz.items.map((i, n) => (
            <li key={i.questionId} className="flex gap-3 py-3">
              <span className="w-6 shrink-0 text-muted-foreground">{n + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2">{stripQuizMarkdown(i.question.prompt)}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {i.question.type === "MCQ" ? "Multiple choice" : "Long answer"}, {i.question.topic.name}{i.question.origin === "GENERATED" ? ", by Claude" : `, ${ORIGIN_LABELS[i.question.origin].toLowerCase()}`}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Section>
    </Screen>
  );
}
