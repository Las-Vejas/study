import type { Metadata } from "next";
import { AutoSync } from "@/components/auto-sync";
import { GoalSummary } from "@/components/goal-summary";
import { SessionsList } from "@/components/timer/sessions-list";
import { TimerScreen, type BlockOption } from "@/components/timer/timer-screen";
import { startOfDay } from "@/lib/study";
import { requireUser } from "@/server/auth";
import { isRecallStale } from "@/server/services/recall";
import { listSessions } from "@/server/services/sessions";
import { getSettings } from "@/server/services/settings";
import { getStudyToday } from "@/server/services/study-stats";
import { todayBlockOptions } from "@/server/services/timer-page";

export const metadata: Metadata = { title: "Timer" };

export default async function TimerPage({ searchParams }: PageProps<"/timer">) {
  const user = await requireUser();
  const { block } = await searchParams;
  const [settings, today, sessions, blocks, recallStale] = await Promise.all([
    getSettings(user.id),
    getStudyToday(user),
    listSessions(user.id, { from: startOfDay(new Date(), user.timeZone).toISOString(), limit: 100 }),
    todayBlockOptions(user),
    isRecallStale(user.id),
  ]);
  return (
    <TimerScreen
      settings={settings}
      blocks={blocks as BlockOption[]}
      initialBlockId={typeof block === "string" ? block : null}
      aside={
        <div className="max-md:mt-10">
          <GoalSummary progress={today} />
        </div>
      }
    >
      {recallStale && <AutoSync from="recall" />}
      <SessionsList title="Today's sessions" sessions={JSON.parse(JSON.stringify(sessions))} emptyText="Nothing logged today yet." />
    </TimerScreen>
  );
}
