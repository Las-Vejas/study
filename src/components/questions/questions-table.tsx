"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLinkIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useQuestionDialog } from "@/components/question-dialog";
import { useUser } from "@/components/user-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/client-api";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatDate, scorePercent, scoreTone } from "@/lib/format";
import type { QuestionRow } from "@/lib/types";
import { subjectColour } from "@/lib/subject-colour";

export function QuestionsTable({ questions, showSubject = true }: { questions: QuestionRow[]; showSubject?: boolean }) {
  const router = useRouter();
  const { openEdit } = useQuestionDialog();
  const { timeZone } = useUser();
  const [deleting, setDeleting] = useState<QuestionRow | null>(null);

  async function remove(q: QuestionRow) {
    try {
      await api(`/api/questions/${q.id}`, { method: "DELETE" });
      toast.success("Question deleted");
      setDeleting(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete the question");
    }
  }

  return (
    <>
      <div className="min-w-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Question</TableHead>
              <TableHead className="hidden md:table-cell">Topic</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead className="hidden lg:table-cell">Mistake</TableHead>
              <TableHead className="hidden sm:table-cell">Logged</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {questions.map((q) => {
              const pct = scorePercent(q.scoreGained, q.marks);
              return (
                <TableRow key={q.id}>
                  <TableCell className="whitespace-normal">
                    <div className="font-[550]">
                      {q.paper ? `${q.paper.code} ` : ""}Q{q.questionNumber}
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        {q.session}
                        {q.variant ? `, ${q.variant}` : ""}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      {showSubject && (
                        <span className="inline-flex items-center gap-1">
                          <span className="size-2 rounded-full" style={{ background: subjectColour(q.subject) }} />
                          {q.subject.name}
                        </span>
                      )}
                      <span className="md:hidden">
                        {q.topic.number}. {q.topic.name}
                      </span>
                      {q.commandWord && <Badge variant="outline">{q.commandWord}</Badge>}
                    </div>
                    {q.notes && <p className="mt-1 text-xs text-muted-foreground">{q.notes}</p>}
                  </TableCell>
                  <TableCell className="hidden max-w-56 whitespace-normal md:table-cell">
                    <Link href={`/topics/${q.topic.id}`} className="hover:underline">
                      {q.topic.number}. {q.topic.name}
                    </Link>
                    {q.subtopic && <div className="text-xs text-muted-foreground">{q.subtopic}</div>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className={`font-[550] ${scoreTone(pct)}`}>
                      {q.scoreGained}/{q.marks}
                    </div>
                    <div className="text-xs text-muted-foreground">{Math.round(pct)}%</div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {q.mistakeType === "NONE" ? (
                      <span className="text-muted-foreground">–</span>
                    ) : (
                      <Badge variant="secondary">{MISTAKE_LABELS[q.mistakeType]}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(q.createdAt, timeZone)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-0.5">
                      {q.sourceUrl && (
                        <Button variant="ghost" size="icon-sm" asChild>
                          <a href={q.sourceUrl} target="_blank" rel="noreferrer" aria-label="Open in Bracket">
                            <ExternalLinkIcon />
                          </a>
                        </Button>
                      )}
                      <Button variant="ghost" size="icon-sm" aria-label="Edit question" onClick={() => openEdit(q)}>
                        <PencilIcon />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete question" onClick={() => setDeleting(q)}>
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this question?"
        description={
          deleting
            ? `${deleting.subject.name}, ${deleting.session}, Q${deleting.questionNumber}. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete question"
        onConfirm={() => deleting && remove(deleting)}
      />
    </>
  );
}
