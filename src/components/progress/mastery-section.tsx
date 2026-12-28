import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { MeterRows } from "@/components/graphs/charts";
import { Count } from "@/components/graphs/count";
import { NewQuestionButton } from "@/components/question-dialog";
import { Section, Stat } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WEAK_TOPIC_MIN_QUESTIONS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { subjectColour } from "@/lib/subject-colour";
import type { loadStats } from "@/server/data";

/** Score per topic or subject, and the topics to practise first. */
export function MasterySection({
  stats,
  subjects,
  subjectId,
}: {
  stats: Awaited<ReturnType<typeof loadStats>>;
  subjects: { id: string; name: string }[];
  subjectId: string | null;
}) {
  const subjectName = new Map(subjects.map((s) => [s.id, s.name]));
  if (stats.overall.questions === 0)
    return (
      <EmptyState
        title="No questions logged yet"
        description="Log your first past paper question to see your scores and weakest topics."
        action={
          <NewQuestionButton defaults={subjectId ? { subjectId } : undefined}>
            <PlusIcon /> Log your first question
          </NewQuestionButton>
        }
      />
    );

  return (
    <div className="grid gap-10">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Section title="Topics to practise" note={`Lowest averages, with at least ${WEAK_TOPIC_MIN_QUESTIONS} questions.`}>
          {stats.weakestTopics.length === 0 ? (
            <p className="text-muted-foreground">Log at least {WEAK_TOPIC_MIN_QUESTIONS} questions on a topic to see it here.</p>
          ) : (
            <ol className="rows">
              {stats.weakestTopics.map((t) => (
                <li key={t.topicId}>
                  <Link href={`/topics/${t.topicId}`} className="group flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-[550] group-hover:underline">
                        {t.number}. {t.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {!subjectId && `${subjectName.get(t.subjectId)}, `}
                        {t.questions} questions
                      </span>
                    </span>
                    <span className={`font-[550] ${scoreTone(t.averagePercent)}`}>{formatPercent(t.averagePercent)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <div className="grid content-start gap-8">
          {!subjectId && (
            <Section title="Average per subject" note="Choose one above to see its topics.">
              <MeterRows
                rows={stats.subjects.map((s) => ({
                  key: s.subjectId,
                  percent: s.averagePercent ?? 0,
                  value: <span className={scoreTone(s.averagePercent)}>{formatPercent(s.averagePercent)}</span>,
                  label: (
                    <Link href={`/progress?subject=${s.subjectId}`} className="hover:underline">
                      <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: subjectColour(s) }} />
                      {s.name}
                    </Link>
                  ),
                }))}
              />
            </Section>
          )}
          <div className="grid grid-cols-3 gap-4">
            <Stat label="Questions" note="all time">
              <Count value={stats.overall.questions} />
            </Stat>
            <Stat label="This week" note="since Monday">
              <Count value={stats.questionsThisWeek} />
            </Stat>
            <Stat label="Marks" note={`of ${stats.overall.marks}`}>
              <Count value={stats.overall.gained} />
            </Stat>
          </div>
          <Button asChild variant="outline" className="justify-self-start">
            <Link href={subjectId ? `/questions?subject=${subjectId}` : "/questions"}>Open the question log</Link>
          </Button>
        </div>
      </div>

      {subjectId && (
        <Section title="Every topic">
          {stats.topics.length === 0 ? (
            <EmptyState
              title="No topics yet"
              description="Add the topics for this subject so you can log questions against them."
              action={
                <Button asChild>
                  <Link href={`/topics?subject=${subjectId}`}>
                    <PlusIcon /> Add the first topic
                  </Link>
                </Button>
              }
            />
          ) : (
            <MeterRows
              rows={stats.topics.map((t) => ({
                key: t.topicId,
                percent: t.averagePercent ?? 0,
                value: (
                  <span className={scoreTone(t.averagePercent)}>
                    {formatPercent(t.averagePercent)}
                    <span className="ml-2 hidden w-24 text-muted-foreground sm:inline-block">
                      {t.questions} question{t.questions === 1 ? "" : "s"}
                    </span>
                  </span>
                ),
                label: (
                  <Link href={`/topics/${t.topicId}`} className="hover:underline">
                    {t.number}. {t.name}
                    {t.level && (
                      <Badge variant="outline" className="ml-2 align-middle max-sm:hidden">
                        {t.level}
                      </Badge>
                    )}
                  </Link>
                ),
              }))}
            />
          )}
        </Section>
      )}
    </div>
  );
}
