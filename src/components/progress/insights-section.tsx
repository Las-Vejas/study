import Link from "next/link";
import { FlameIcon, PlusIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { TrendChart } from "@/components/insights/trend-chart";
import { NewQuestionButton } from "@/components/question-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MISTAKE_LABELS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { loadInsights } from "@/server/data";
import type { QuestionSourceValue } from "@/lib/constants";

/** Trend, mistakes, command words, papers, stale and improving/slipping topics. */
export async function InsightsSection({
  user,
  subjectId,
  source,
}: {
  user: { id: string; timeZone: string };
  subjectId: string | null;
  source?: QuestionSourceValue | null;
}) {
  const insights = await loadInsights(user, subjectId, source ?? null);

  return (
    <>
      {insights.totalQuestions === 0 ? (
        <EmptyState
          title="Nothing to analyse yet"
          description="Insights appear once you have logged a few questions."
          action={
            <NewQuestionButton defaults={subjectId ? { subjectId } : undefined}>
              <PlusIcon /> Log a question
            </NewQuestionButton>
          }
        />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader>
                <CardDescription>Current streak</CardDescription>
                <CardTitle className="flex items-center gap-2 figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">
                  {insights.streak.current}
                  <span className="text-base font-normal text-muted-foreground">day{insights.streak.current === 1 ? "" : "s"}</span>
                  {insights.streak.current >= 3 && <FlameIcon className="size-6 text-primary-text" aria-label="On a streak" />}
                </CardTitle>
                <p className="text-xs text-muted-foreground">Days in a row with at least one question</p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Longest streak</CardDescription>
                <CardTitle className="figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">{insights.streak.longest}</CardTitle>
                <p className="text-xs text-muted-foreground">days</p>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Active days</CardDescription>
                <CardTitle className="figures text-[1.75rem] leading-none sm:text-[clamp(2.25rem,1.5rem+1.6vw,3.5rem)]">{insights.streak.activeDaysLast30}</CardTitle>
                <p className="text-xs text-muted-foreground">in the last 30 days</p>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Last 12 weeks</CardTitle>
              <CardDescription>Weeks start on Monday in your time zone.</CardDescription>
            </CardHeader>
            <CardContent>
              <TrendChart data={insights.weeklyTrend} />
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Mistakes</CardTitle>
                <CardDescription>
                  {insights.questionsWithoutMistake} of {insights.totalQuestions} questions had no mistake recorded.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {insights.mistakes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No mistakes recorded yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {insights.mistakes.map((m) => (
                      <li key={m.type} className="grid gap-1.5">
                        <div className="flex justify-between text-sm">
                          <span>{MISTAKE_LABELS[m.type]}</span>
                          <span className="text-muted-foreground tabular-nums">
                            {m.count} · {m.share}%
                          </span>
                        </div>
                        <Progress value={m.share} aria-label={`${MISTAKE_LABELS[m.type]} share`} />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Command words</CardTitle>
                <CardDescription>Average score by the instruction in the question.</CardDescription>
              </CardHeader>
              <CardContent>
                {insights.commandWords.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Add a command word when you log questions to see this.</p>
                ) : (
                  <ScoreList rows={insights.commandWords.map((c) => ({ key: c.word, label: c.word, questions: c.questions, pct: c.averagePercent }))} />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Papers</CardTitle>
                <CardDescription>Average score by paper.</CardDescription>
              </CardHeader>
              <CardContent>
                {insights.papers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Choose a paper when you log questions to see this.</p>
                ) : (
                  <ScoreList rows={insights.papers.map((p) => ({ key: p.paperId, label: p.code, questions: p.questions, pct: p.averagePercent }))} />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Getting better or worse</CardTitle>
                <CardDescription>Last 4 weeks compared with before (topics with 2+ questions in each).</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {insights.improving.length === 0 && insights.slipping.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not enough history yet.</p>
                ) : (
                  <>
                    {insights.improving.map((t) => (
                      <ChangeRow key={t.topicId} up {...t} />
                    ))}
                    {insights.slipping.map((t) => (
                      <ChangeRow key={t.topicId} up={false} {...t} />
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Time to revisit</CardTitle>
              <CardDescription>
                Topics you have practised but not for 3 weeks or more.
                {insights.neverPractised > 0 && ` ${insights.neverPractised} topic(s) have never been practised.`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {insights.staleTopics.length === 0 ? (
                <p className="text-sm text-muted-foreground">Everything you have practised is recent. Nice.</p>
              ) : (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {insights.staleTopics.slice(0, 10).map((t) => (
                    <li key={t.topicId} className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
                      <Link href={`/topics/${t.topicId}`} className="truncate hover:underline">
                        {t.number}. {t.name}
                      </Link>
                      <span className="shrink-0 text-xs text-muted-foreground">{t.daysAgo} days ago</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}

function ScoreList({ rows }: { rows: { key: string; label: string; questions: number; pct: number | null }[] }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-1.5">
          <div className="flex justify-between text-sm">
            <span>{r.label}</span>
            <span className="tabular-nums">
              <span className={`font-medium ${scoreTone(r.pct)}`}>{formatPercent(r.pct)}</span>
              <span className="text-muted-foreground"> · {r.questions}</span>
            </span>
          </div>
          <Progress value={r.pct ?? 0} aria-label={`${r.label} average`} />
        </li>
      ))}
    </ul>
  );
}

function ChangeRow({
  up,
  topicId,
  number,
  name,
  earlierPercent,
  recentPercent,
  change,
}: {
  up: boolean;
  topicId: string;
  number: number;
  name: string;
  earlierPercent: number;
  recentPercent: number;
  change: number;
}) {
  const Icon = up ? TrendingUpIcon : TrendingDownIcon;
  return (
    <div className="flex items-center gap-3 text-sm">
      <Icon className={`size-4 shrink-0 ${up ? "text-positive" : "text-primary-text"}`} aria-label={up ? "Improving" : "Slipping"} />
      <Link href={`/topics/${topicId}`} className="min-w-0 flex-1 truncate hover:underline">
        {number}. {name}
      </Link>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {Math.round(earlierPercent)}% → {Math.round(recentPercent)}% ({change > 0 ? "+" : ""}
        {Math.round(change)})
      </span>
    </div>
  );
}
