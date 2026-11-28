import type { Metadata } from "next";
import { GoalCards } from "@/components/goal-card";
import { PageHeader } from "@/components/page-header";
import { SessionsList } from "@/components/timer/sessions-list";
import { TimerPanel, type BlockOption } from "@/components/timer/timer-panel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { startOfDay } from "@/lib/study";
import { requireUser } from "@/server/auth";
import { listSessions } from "@/server/services/sessions";
import { getSettings } from "@/server/services/settings";
import { getStudyToday } from "@/server/services/study-stats";
import { todayBlockOptions } from "@/server/services/timer-page";

export const metadata: Metadata = { title: "Timer" };

export default async function TimerPage({ searchParams }: PageProps<"/timer">) {
  const user = await requireUser();
  const { block } = await searchParams;
  const [settings, today, sessions, blocks] = await Promise.all([
    getSettings(user.id),
    getStudyToday(user),
    listSessions(user.id, { from: startOfDay(new Date(), user.timeZone).toISOString(), limit: 100 }),
    todayBlockOptions(user),
  ]);
  return (
    <>
      <PageHeader title="Timer" description="Pomodoro, stopwatch or countdown. Breaks and pauses don't count as study time." />
      <TimerPanel settings={settings} blocks={blocks as BlockOption[]} initialBlockId={typeof block === "string" ? block : null} />
      <div className="mt-6">
        <GoalCards progress={today} />
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Today&apos;s sessions</CardTitle>
          <CardDescription>Edit a session, or add time you studied without the timer.</CardDescription>
        </CardHeader>
        <CardContent>
          <SessionsList sessions={JSON.parse(JSON.stringify(sessions))} emptyText="Nothing logged today yet." />
        </CardContent>
      </Card>
    </>
  );
}
