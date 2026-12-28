import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import Link from "next/link";
import { PencilIcon, PlusIcon } from "lucide-react";
import { QuestionEditor } from "@/components/quiz/question-editor";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { Button } from "@/components/ui/button";
import { DIFFICULTY_LABELS, ORIGIN_LABELS } from "@/lib/schemas/quiz";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { listQuizQuestions } from "@/server/services/quiz";
import { stripQuizMarkdown } from "@/components/quiz/quiz-markdown";

export const metadata: Metadata = { title: "Question bank" };

export default async function BankPage({ searchParams }: PageProps<"/quiz/bank">) {
  const user = await requireUser();
  const sp = await searchParams;
  const subjects = await db.subject.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  const subjectId = typeof sp.subject === "string" && subjects.some((s) => s.id === sp.subject) ? sp.subject : undefined;
  const questions = await listQuizQuestions(user.id, { subjectId });
  return (
    <Screen title="Question bank" detail={`${questions.length} question${questions.length === 1 ? "" : "s"}, yours and Claude's`} actions={<QuestionEditor trigger={<Button><PlusIcon /> New question</Button>} />}>
      <SubjectSwitcher subjects={subjects} value={subjectId ?? null} allowAll />
      {questions.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          No questions yet. <Link className="underline" href="/quiz">Ask Claude for a quiz</Link> or extract one from a past paper.
        </p>
      ) : (
        <ul className="rows mt-3">
          {questions.map((q) => (
            <li key={q.id} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2">{stripQuizMarkdown(q.prompt)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {q.type === "MCQ" ? "Multiple choice" : `Long answer, ${q.marks} marks`}, {q.subject.name}, {q.topic.name}, {DIFFICULTY_LABELS[q.difficulty].toLowerCase()},{" "}
                  {q.origin === "GENERATED" ? "by Claude" : ORIGIN_LABELS[q.origin].toLowerCase()}
                  {q.sourceFile && (
                    <>
                      {": "}
                      <Link className="underline" href={`/files/${q.sourceFile.id}`}>
                        {q.sourceFile.name}
                        {q.sourcePage ? ` p.${q.sourcePage}` : ""}
                      </Link>
                    </>
                  )}
                  {q.editedAt && " (edited)"}
                </p>
              </div>
              <QuestionEditor
                question={JSON.parse(JSON.stringify(q))}
                trigger={
                  <Button size="icon" variant="ghost" aria-label="Edit question">
                    <PencilIcon />
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}
