import type { Metadata } from "next";
import Link from "next/link";
import { PencilIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { QuestionEditor } from "@/components/quiz/question-editor";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <>
      <PageHeader title="Question bank" description={`${questions.length} question${questions.length === 1 ? "" : "s"}. Edit any of them, including Claude's.`}>
        <SubjectSwitcher subjects={subjects} value={subjectId ?? null} allowAll />
        <QuestionEditor />
      </PageHeader>
      <Card>
        <CardContent>
          {questions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No questions yet. <Link className="underline" href="/quiz">Ask Claude for a quiz</Link> or extract one from a past paper.
            </p>
          ) : (
            <ul className="band-list">
              {questions.map((q) => (
                <li key={q.id} className="flex items-start gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm">{stripQuizMarkdown(q.prompt)}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Badge variant="outline">{q.type === "MCQ" ? "Multiple choice" : `Long answer · ${q.marks} marks`}</Badge>
                      <Badge variant="outline">
                        {q.subject.name} · {q.topic.name}
                      </Badge>
                      <Badge variant="outline">{DIFFICULTY_LABELS[q.difficulty]}</Badge>
                      <Badge variant="secondary">
                        {ORIGIN_LABELS[q.origin]}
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
                      </Badge>
                    </div>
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
        </CardContent>
      </Card>
    </>
  );
}
