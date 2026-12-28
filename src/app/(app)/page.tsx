import type { Metadata } from "next";
import Link from "next/link";
import { InboxIcon, PlayIcon, SparklesIcon } from "lucide-react";
import { AutoSync } from "@/components/auto-sync";
import { GoalSummary } from "@/components/goal-summary";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { SessionsList } from "@/components/timer/sessions-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BLOCK_STATUS_LABELS } from "@/lib/calendar-ui";
import { WEAK_TOPIC_MIN_QUESTIONS } from "@/lib/constants";
import { formatTime } from "@/lib/datetime-input";
import { formatPercent, scoreTone } from "@/lib/format";
import { countdown } from "@/lib/grades";
import { TASK_KIND_LABELS, TASK_STATUS_LABELS } from "@/lib/schemas/inbox";
import { startOfDay } from "@/lib/study";
import { subjectColour } from "@/lib/subject-colour";
import { formatDuration } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { requireUser } from "@/server/auth";
import { loadStats } from "@/server/data";
import { listEvents, listPlans } from "@/server/services/calendar";
import { isRecallStale } from "@/server/services/recall";
import { listSessions } from "@/server/services/sessions";
import { getStudyToday } from "@/server/services/study-stats";
import { listTasks } from "@/server/services/tasks";
import { listTests } from "@/server/services/tests";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const now = new Date();
  const from = startOfDay(now, user.timeZone);
  const to = new Date(from.getTime() + 86400_000);
  const [today, sessions, stats, events, upcoming, completed, drafts, review, open, recallStale] = await Promise.all([
    getStudyToday(user),
    listSessions(user.id, { from: from.toISOString(), limit: 50 }),
    loadStats(user, null),
    listEvents(user.id, { from: from.toISOString(), to: to.toISOString(), includeProposed: false }),
    listTests(user.id, { status: "upcoming", limit: 4 }),
    listTests(user.id, { status: "completed", limit: 4 }),
    listPlans(user.id, { status: "DRAFT" }),
    listTasks(user.id, { status: "NEEDS_REVIEW" }),
    listTasks(user.id, { status: "open" }),
    isRecallStale(user.id),
  ]);
  const blocks = events.flatMap((e) => (e.type === "block" ? [e.block] : []));
  const nextTests = upcoming.filter((t) => t.startsAt >= from);
  const tasks = [...review, ...open].slice(0, 5);

  // What matters now: the block that is on or comes next, otherwise how today is going.
  const next = blocks.find((b) => (b.status === "PLANNED" || b.status === "PARTLY_DONE") && new Date(b.endsAt) > now);
  const left = today.goalMinutes * 60 - today.todaySeconds;
  const goal = !today.goalMinutes ? "" : left > 0 ? `${formatDuration(left)} to go to your goal` : "Daily goal reached";
  const title = next ? next.subject.name : today.todaySeconds ? `${formatDuration(today.todaySeconds)} studied` : "Ready to study?";
  const detail = next
    ? `${new Date(next.startsAt) <= now ? `Now, until ${formatTime(next.endsAt, user.timeZone)}` : `At ${formatTime(next.startsAt, user.timeZone)}, ${next.durationMinutes} min`}${next.topic ? `, ${next.topic.name}` : ""}`
    : goal;

  return (
    <Screen
      title={title}
      detail={detail}
      actions={
        <Button asChild>
          <Link href={next ? `/timer?block=${next.id}` : "/timer"}>
            <PlayIcon /> Start studying
          </Link>
        </Button>
      }
      aside={
        <div className="grid gap-9 max-md:mt-10">
          <GoalSummary progress={today} />
          <Section title="Next tests">
            {nextTests.length === 0 ? (
              <p className="text-muted-foreground">
                None coming up.{" "}
                <Link className="underline" href="/tests">
                  Add one
                </Link>
              </p>
            ) : (
              <ul className="rows">
                {nextTests.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tests/${t.id}`} className="group flex items-center gap-3 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-[550] group-hover:underline">{t.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {t.subject.name}, {formatDate(t.startsAt, user.timeZone)}
                        </span>
                      </span>
                      <span className="flex-none text-xs text-muted-foreground">{countdown(t.startsAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
          {completed.length > 0 && (
            <Section title="Recent results">
              <ul className="rows">
                {completed.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tests/${t.id}`} className="group flex items-center gap-3 py-2.5">
                      <span className="min-w-0 flex-1 truncate font-[550] group-hover:underline">{t.title}</span>
                      <span className={`font-[550] ${scoreTone(t.totals.percent)}`}>{formatPercent(t.totals.percent)}</span>
                      {t.totals.grade && <span className="w-5 text-right text-muted-foreground">{t.totals.grade}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Weakest topics">
            {stats.weakestTopics.length === 0 ? (
              <p className="text-muted-foreground">Log {WEAK_TOPIC_MIN_QUESTIONS} questions on a topic to see your weakest ones here.</p>
            ) : (
              <ol className="rows">
                {stats.weakestTopics.map((t) => (
                  <li key={t.topicId}>
                    <Link href={`/topics/${t.topicId}`} className="group flex items-center gap-3 py-2.5">
                      <span className="min-w-0 flex-1 truncate font-[550] group-hover:underline">{t.name}</span>
                      <span className={`font-[550] ${scoreTone(t.averagePercent)}`}>{formatPercent(t.averagePercent)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </div>
      }
    >
      {recallStale && <AutoSync from="recall" />}
      <div className="grid gap-9">
        {drafts.length + tasks.length > 0 && (
          <Section title="From Claude">
            <ul className="rows">
              {drafts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <SparklesIcon aria-hidden className="text-primary-text" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-[550]">{p.title}</span>
                    <span className="block text-xs text-muted-foreground">Proposed plan, {p.blocks.length} blocks</span>
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/calendar/plans/${p.id}`}>Review</Link>
                  </Button>
                </li>
              ))}
              {tasks.map((t) => (
                <li key={t.id}>
                  <Link href={`/inbox/${t.id}`} className="group flex items-center gap-3 py-2.5">
                    <InboxIcon aria-hidden className="text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-[550] group-hover:underline">{TASK_KIND_LABELS[t.kind]}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {t.label}
                        {t.test ? `, ${t.test.title}` : ""}
                      </span>
                    </span>
                    <Badge variant={t.status === "NEEDS_REVIEW" ? "accent" : "outline"}>{TASK_STATUS_LABELS[t.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section
          title="Today's plan"
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/calendar">Open calendar</Link>
            </Button>
          }
        >
          {blocks.length === 0 ? (
            <p className="text-muted-foreground">
              No study blocks today.{" "}
              <Link className="underline" href="/calendar">
                Plan some
              </Link>{" "}
              or ask Claude for a revision plan.
            </p>
          ) : (
            <ul className="rows">
              {blocks.map((b, i) => (
                <li key={b.id} className="arrive flex items-center gap-3.5 py-2.5" style={{ "--i": i } as React.CSSProperties}>
                  <span className="w-11 shrink-0 text-muted-foreground">{formatTime(b.startsAt, user.timeZone)}</span>
                  <span aria-hidden className="h-9 w-1 shrink-0 rounded-full" style={{ background: subjectColour(b.subject) }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-[550]">{b.subject.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {b.topic && `${b.topic.name}, `}
                      {b.actualSeconds ? `${formatDuration(b.actualSeconds)} of ${formatDuration(b.plannedSeconds)}` : formatDuration(b.plannedSeconds)}
                    </span>
                  </span>
                  {b.status === "DONE" || b.status === "SKIPPED" ? (
                    <span className="text-xs text-muted-foreground">{BLOCK_STATUS_LABELS[b.status]}</span>
                  ) : (
                    <Button asChild size="icon" variant="outline">
                      <Link href={`/timer?block=${b.id}`} aria-label={`Start timer for ${b.subject.name}`}>
                        <PlayIcon />
                      </Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <SessionsList title="Studied today" sessions={JSON.parse(JSON.stringify(sessions))} emptyText="Nothing yet. Start the timer when you begin." />
      </div>
    </Screen>
  );
}
