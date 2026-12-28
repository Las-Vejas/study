import Link from "next/link";
import { PlusIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Bars, Line, MeterRows } from "@/components/graphs/charts";
import { Count } from "@/components/graphs/count";
import { NewQuestionButton } from "@/components/question-dialog";
import { Section, Stat } from "@/components/section";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import type { Insights, TopicChange } from "@/lib/insights";

const weekLabel = (key: string) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const questions = (n: number) => `${n} question${n === 1 ? "" : "s"}`;

/** Mistakes, trend, command words, papers, stale and improving or slipping topics. */
export function InsightsSection({ insights, subjectId }: { insights: Insights; subjectId: string | null }) {
  if (insights.totalQuestions === 0)
    return (
      <EmptyState
        title="Nothing to look at yet"
        description="This fills in once you have logged a few questions."
        action={
          <NewQuestionButton defaults={subjectId ? { subjectId } : undefined}>
            <PlusIcon /> Log a question
          </NewQuestionButton>
        }
      />
    );

  const weeks = insights.weeklyTrend;
  const axis = (i: number) => (i === 0 || i === weeks.length - 1 || i === Math.floor(weeks.length / 2) ? weekLabel(weeks[i].weekStart) : undefined);
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-14">
      <Section title="Mistakes" note={`${insights.questionsWithoutMistake} of ${insights.totalQuestions} questions had none.`}>
        {insights.mistakes.length === 0 ? (
          <p className="text-muted-foreground">No mistakes recorded yet.</p>
        ) : (
          <MeterRows rows={insights.mistakes.map((m) => ({ key: m.type, label: MISTAKE_LABELS[m.type], percent: m.share, value: `${m.share}%` }))} />
        )}
      </Section>

      <Section title="Getting better or worse" note="The last 4 weeks against before, for topics with 2 or more questions in each.">
        {insights.improving.length + insights.slipping.length === 0 ? (
          <p className="text-muted-foreground">Not enough history yet.</p>
        ) : (
          <div className="rows">
            {insights.improving.map((t) => (
              <ChangeRow key={t.topicId} up {...t} />
            ))}
            {insights.slipping.map((t) => (
              <ChangeRow key={t.topicId} up={false} {...t} />
            ))}
          </div>
        )}
      </Section>

      <Section title="Average score" note="Each week, for the last 12.">
        <Line
          label="Average score per week"
          empty="Log questions in two different weeks to see a line."
          data={weeks.map((w, i) => ({
            v: w.averagePercent,
            label: axis(i),
            tip: `Week of ${weekLabel(w.weekStart)}: ${w.averagePercent === null ? "no questions" : `${Math.round(w.averagePercent)}%`}`,
          }))}
        />
      </Section>

      <Section title="Questions logged" note="Each week, for the last 12.">
        <Bars
          label="Questions logged per week"
          height={160}
          data={weeks.map((w, i) => ({ v: w.questions, label: axis(i), tip: `Week of ${weekLabel(w.weekStart)}: ${questions(w.questions)}` }))}
        />
      </Section>

      <Section title="Command words" note="Average by the instruction in the question.">
        {insights.commandWords.length === 0 ? (
          <p className="text-muted-foreground">Add a command word when you log questions to see this.</p>
        ) : (
          <Scores rows={insights.commandWords.map((c) => ({ key: c.word, label: c.word, pct: c.averagePercent }))} />
        )}
      </Section>

      <Section title="Papers" note="Average by paper.">
        {insights.papers.length === 0 ? (
          <p className="text-muted-foreground">Choose a paper when you log questions to see this.</p>
        ) : (
          <Scores rows={insights.papers.map((p) => ({ key: p.paperId, label: p.code, pct: p.averagePercent }))} />
        )}
      </Section>

      <Section
        title="Time to revisit"
        note={`Practised, but not for 3 weeks or more.${insights.neverPractised > 0 ? ` ${insights.neverPractised} have never been practised.` : ""}`}
      >
        {insights.staleTopics.length === 0 ? (
          <p className="text-muted-foreground">Everything you have practised is recent.</p>
        ) : (
          <ul className="rows">
            {insights.staleTopics.slice(0, 10).map((t) => (
              <li key={t.topicId} className="flex items-center justify-between gap-3 py-2.5">
                <Link href={`/topics/${t.topicId}`} className="truncate font-[550] hover:underline">
                  {t.number}. {t.name}
                </Link>
                <span className="shrink-0 text-xs text-muted-foreground">{t.daysAgo} days ago</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Days in a row" note="Days with at least one question logged.">
        <div className="grid grid-cols-3 gap-4">
          <Stat label="Now">
            <Count value={insights.streak.current} />
          </Stat>
          <Stat label="Longest">
            <Count value={insights.streak.longest} />
          </Stat>
          <Stat label="Last 30 days">
            <Count value={insights.streak.activeDaysLast30} />
          </Stat>
        </div>
      </Section>
    </div>
  );
}

function Scores({ rows }: { rows: { key: string; label: string; pct: number | null }[] }) {
  return (
    <MeterRows
      rows={rows.map((r) => ({ key: r.key, label: r.label, percent: r.pct ?? 0, value: <span className={scoreTone(r.pct)}>{formatPercent(r.pct)}</span> }))}
    />
  );
}

function ChangeRow({ up, topicId, number, name, earlierPercent, recentPercent }: { up: boolean } & TopicChange) {
  const Icon = up ? TrendingUpIcon : TrendingDownIcon;
  return (
    <div className="flex items-center gap-3 py-2.5">
      <Icon className={`shrink-0 ${up ? "text-positive" : "text-destructive"}`} aria-label={up ? "Improving" : "Slipping"} />
      <Link href={`/topics/${topicId}`} className="min-w-0 flex-1 truncate font-[550] hover:underline">
        {number}. {name}
      </Link>
      <span className="shrink-0 text-xs text-muted-foreground">
        {Math.round(earlierPercent)}% to {Math.round(recentPercent)}%
      </span>
    </div>
  );
}
