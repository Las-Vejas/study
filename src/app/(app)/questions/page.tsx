import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { NewQuestionButton } from "@/components/question-dialog";
import { QuestionFilters } from "@/components/questions/question-filters";
import { QuestionsTable } from "@/components/questions/questions-table";
import { questionFiltersSchema } from "@/lib/validation";
import { requireUser } from "@/server/auth";
import { findQuestions, loadCatalog } from "@/server/data";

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
    sort: first(sp.sort),
  });
  const [catalog, questions] = await Promise.all([loadCatalog(user.id), findQuestions(user.id, filters, sort)]);
  const filtered = Object.values(filters).some((v) => v !== undefined);

  return (
    <>
      <PageHeader
        title="Questions"
        description={`${questions.length} question${questions.length === 1 ? "" : "s"}${filtered ? " match your filters" : " logged"}.`}
      >
        <NewQuestionButton defaults={filters.subjectId ? { subjectId: filters.subjectId, topicId: filters.topicId } : undefined}>
          <PlusIcon /> New question
        </NewQuestionButton>
      </PageHeader>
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
    </>
  );
}
