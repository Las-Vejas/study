import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { PlusIcon } from "lucide-react";
import { BracketAutoSync } from "@/components/bracket-auto-sync";
import { FilterLinks } from "@/components/filter-links";
import { EmptyState } from "@/components/empty-state";
import { NewQuestionButton } from "@/components/question-dialog";
import { QuestionFilters } from "@/components/questions/question-filters";
import { QuestionsTable } from "@/components/questions/questions-table";
import { questionFiltersSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { findQuestions, loadCatalog } from "@/server/data";
import { getBracket } from "@/server/services/bracket";

export const metadata: Metadata = { title: "Questions" };

export default async function QuestionsPage({ searchParams }: PageProps<"/questions">) {
  const user = await requireUser();
  const sp = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const { sort, ...filters } = questionFiltersSchema.parse({
    subjectId: first(sp.subject),
    topicId: first(sp.topic),
    paperId: first(sp.paper),
    mistakeType: first(sp.mistake),
    minScore: first(sp.min),
    maxScore: first(sp.max),
    lostMarks: first(sp.lost),
    sort: first(sp.sort),
  });
  const [catalog, questions, bracket] = await Promise.all([loadCatalog(user.id), findQuestions(user.id, filters, sort), getBracket(user.id)]);
  const filtered = Object.values(filters).some((v) => v !== undefined);

  const href = (lost: boolean) => {
    const p = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (k === "lost" || !first(v) ? [] : [[k, first(v)!]])));
    if (lost) p.set("lost", "1");
    return p.size ? `/questions?${p}` : "/questions";
  };

  return (
    <Screen
      title="Question log"
      detail={`${questions.length} question${questions.length === 1 ? "" : "s"}${filtered ? " match your filters" : " logged"}`}
      actions={
        <NewQuestionButton defaults={filters.subjectId ? { subjectId: filters.subjectId, topicId: filters.topicId } : undefined}>
          <PlusIcon /> New question
        </NewQuestionButton>
      }
    >
      {bracket.stale && <BracketAutoSync />}
      <FilterLinks
        label="Which questions"
        className="mb-5"
        items={[
          { key: "all", href: href(false), label: "All questions", active: !filters.lostMarks },
          { key: "lost", href: href(true), label: "Lost marks", active: !!filters.lostMarks },
        ]}
      />
      <QuestionFilters catalog={catalog} />
      {questions.length === 0 ? (
        <EmptyState
          title={filtered ? "No questions match these filters" : "No questions logged yet"}
          description={filtered ? "Try clearing a filter." : "Log a past paper question to start tracking your scores."}
          action={
            !filtered && (
              <NewQuestionButton>
                <PlusIcon /> Log your first question
              </NewQuestionButton>
            )
          }
        />
      ) : (
        <QuestionsTable questions={questions} showSubject={!filters.subjectId} />
      )}
    </Screen>
  );
}
