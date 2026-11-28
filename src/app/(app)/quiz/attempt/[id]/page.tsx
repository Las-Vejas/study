import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { QuizTaker } from "@/components/quiz/quiz-taker";
import { ApiError } from "@/server/api";
import { requireUser } from "@/server/auth";
import { getAttempt } from "@/server/services/quiz";

export const metadata: Metadata = { title: "Quiz" };

export default async function AttemptPage({ params }: PageProps<"/quiz/attempt/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const attempt = await getAttempt(user.id, id).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });
  return (
    <>
      <PageHeader title={attempt.quiz.title} />
      <QuizTaker initial={JSON.parse(JSON.stringify(attempt))} />
    </>
  );
}
