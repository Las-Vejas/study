import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeftIcon, PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { NewQuestionButton } from "@/components/question-dialog";
import { QuestionsTable } from "@/components/questions/questions-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { aggregate, mostCommonMistake } from "@/lib/stats";
import { requireUser } from "@/server/auth";
import { findQuestions, getTopic } from "@/server/data";

export const metadata: Metadata = { title: "Topic" };

export default async function TopicDetailPage({ params }: PageProps<"/topics/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const topic = await getTopic(user.id, id).catch(() => null);
  if (!topic) notFound();
  const questions = await findQuestions(user.id, { topicId: id });
  const stats = aggregate(questions);
  const mistake = mostCommonMistake(questions);

  return (
    <>
      <Link
        href={`/topics?subject=${topic.subject.id}`}
        className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeftIcon className="size-4" /> {topic.subject.name} topics
      </Link>
      <PageHeader
        title={`${topic.number}. ${topic.name}`}
        description={
          <span className="inline-flex items-center gap-2">
            {topic.subject.name}
            {topic.level && <Badge variant="outline">{topic.level}</Badge>}
          </span>
        }
      >
        <NewQuestionButton defaults={{ subjectId: topic.subject.id, topicId: topic.id }}>
          <PlusIcon /> Log a question
        </NewQuestionButton>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Average score</CardDescription>
            <CardTitle className={`figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)] ${scoreTone(stats.averagePercent)}`}>
              {formatPercent(stats.averagePercent)}
            </CardTitle>
            <Progress value={stats.averagePercent ?? 0} className="mt-2" aria-label="Average score" />
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Questions logged</CardDescription>
            <CardTitle className="figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">{stats.questions}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {stats.gained} of {stats.marks} marks
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Most common mistake</CardDescription>
            <CardTitle className="text-xl">{mistake ? MISTAKE_LABELS[mistake.type] : "None recorded"}</CardTitle>
            {mistake && (
              <p className="text-xs text-muted-foreground">
                {mistake.count} of {stats.questions} questions
              </p>
            )}
          </CardHeader>
        </Card>
      </div>

      {questions.length === 0 ? (
        <EmptyState
          title="No questions for this topic yet"
          description="Log a question on this topic to see your average score."
          action={
            <NewQuestionButton defaults={{ subjectId: topic.subject.id, topicId: topic.id }}>
              <PlusIcon /> Log the first question
            </NewQuestionButton>
          }
        />
      ) : (
        <QuestionsTable questions={questions} showSubject={false} />
      )}
    </>
  );
}
