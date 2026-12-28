import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Stat } from "@/components/section";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { Pager } from "@/components/pager";
import { EmptyState } from "@/components/empty-state";
import { NewQuestionButton } from "@/components/question-dialog";
import { QuestionsTable } from "@/components/questions/questions-table";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { pageParam, QUESTIONS_PER_PAGE } from "@/lib/paging";
import { aggregate, mostCommonMistake } from "@/lib/stats";
import { requireUser } from "@/server/auth";
import { findQuestionPage, getTopic, topicScores } from "@/server/data";

export const metadata: Metadata = { title: "Topic" };

export default async function TopicDetailPage({ params, searchParams }: PageProps<"/topics/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const topic = await getTopic(user.id, id).catch(() => null);
  if (!topic) notFound();
  // The figures at the top cover every question, the table shows one page of them.
  const [scores, { questions, total, page, pages, skip }] = await Promise.all([
    topicScores(user.id, id),
    findQuestionPage(user.id, { topicId: id }, "newest", pageParam((await searchParams).page), QUESTIONS_PER_PAGE),
  ]);
  const stats = aggregate(scores);
  const mistake = mostCommonMistake(scores);

  return (
    <Screen
      title={`${topic.number}. ${topic.name}`}
      detail={
        <>
          <Link href={`/topics?subject=${topic.subject.id}`} className="underline">
            {topic.subject.name}
          </Link>
          {topic.level && `, ${topic.level}`}
        </>
      }
      actions={
        <NewQuestionButton defaults={{ subjectId: topic.subject.id, topicId: topic.id }}>
          <PlusIcon /> Log a question
        </NewQuestionButton>
      }
    >
      {questions.length === 0 ? (
        <EmptyState title="No questions for this topic yet" description="Log a question on this topic to see your average score." />
      ) : (
        <>
          <div className="mb-9 grid grid-cols-2 gap-6 sm:grid-cols-3">
            <Stat label="Average score" note={`${stats.gained} of ${stats.marks} marks`} className={scoreTone(stats.averagePercent)}>
              {formatPercent(stats.averagePercent)}
            </Stat>
            <Stat label="Questions logged">{stats.questions}</Stat>
            <Stat label="Most common mistake" note={mistake && `${mistake.count} of ${stats.questions} questions`}>
              {mistake ? MISTAKE_LABELS[mistake.type] : "None"}
            </Stat>
          </div>
          <QuestionsTable questions={questions} showSubject={false} />
          <Pager page={page} pages={pages} from={skip + 1} to={skip + questions.length} total={total} href={(n) => (n > 1 ? `/topics/${id}?page=${n}` : `/topics/${id}`)} />
        </>
      )}
    </Screen>
  );
}
