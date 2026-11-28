import type { Metadata } from "next";
import Link from "next/link";
import { TimerIcon } from "lucide-react";
import { GoalCards } from "@/components/goal-card";
import { PageHeader } from "@/components/page-header";
import { SessionsList } from "@/components/timer/sessions-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WEAK_TOPIC_MIN_QUESTIONS } from "@/lib/constants";
import { formatPercent, scoreTone } from "@/lib/format";
import { startOfDay } from "@/lib/study";
import { requireUser } from "@/server/auth";
import { loadStats } from "@/server/data";
import { listSessions } from "@/server/services/sessions";
import { getStudyToday } from "@/server/services/study-stats";
import { TodayExtras } from "@/components/today/today-extras";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const now = new Date();
  const [today, sessions, stats] = await Promise.all([
    getStudyToday(user),
    listSessions(user.id, { from: startOfDay(now, user.timeZone).toISOString(), limit: 50 }),
    loadStats(user, null),
  ]);
  const dateLabel = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: user.timeZone });

  return (
    <>
      <PageHeader title="Today" description={dateLabel}>
        <Button asChild>
          <Link href="/timer">
            <TimerIcon /> Start studying
          </Link>
        </Button>
      </PageHeader>

      <GoalCards progress={today} />

      <TodayExtras user={user} />

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Studied today</CardTitle>
            <CardDescription>Timed sessions and time you added by hand.</CardDescription>
          </CardHeader>
          <CardContent>
            <SessionsList sessions={JSON.parse(JSON.stringify(sessions))} emptyText="Nothing yet today. Start the timer when you begin." />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weakest topics</CardTitle>
            <CardDescription>Lowest averages with at least {WEAK_TOPIC_MIN_QUESTIONS} questions.</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.weakestTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Log a few questions per topic to see your weakest ones here.</p>
            ) : (
              <ol className="space-y-3">
                {stats.weakestTopics.map((t) => (
                  <li key={t.topicId} className="flex items-center gap-3">
                    <Link href={`/topics/${t.topicId}`} className="min-w-0 flex-1 truncate text-sm hover:underline">
                      {t.number}. {t.name}
                    </Link>
                    <span className={`text-sm font-semibold tabular-nums ${scoreTone(t.averagePercent)}`}>{formatPercent(t.averagePercent)}</span>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/timer`}>Study</Link>
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
