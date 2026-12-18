import Link from "next/link";
import { ClipboardCheckIcon, PlayIcon, SparklesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BLOCK_STATUS_LABELS } from "@/lib/calendar-ui";
import { formatTime } from "@/lib/datetime-input";
import { formatPercent, scoreTone } from "@/lib/format";
import { countdown } from "@/lib/grades";
import { startOfDay } from "@/lib/study";
import { formatDuration } from "@/lib/timer";
import { formatDate } from "@/lib/timezone";
import { listEvents, listPlans } from "@/server/services/calendar";
import { listTests } from "@/server/services/tests";
import { TodayInbox } from "./today-inbox";

/** Today's blocks, next tests, drafts waiting for review and recent results. */
export async function TodayExtras({
  user,
}: {
  user: { id: string; timeZone: string };
}) {
  const from = startOfDay(new Date(), user.timeZone);
  const to = new Date(from.getTime() + 86400_000);
  const [events, upcoming, completed, drafts] = await Promise.all([
    listEvents(user.id, {
      from: from.toISOString(),
      to: to.toISOString(),
      includeProposed: false,
    }),
    listTests(user.id, { status: "upcoming", limit: 4 }),
    listTests(user.id, { status: "completed", limit: 4 }),
    listPlans(user.id, { status: "DRAFT" }),
  ]);
  const blocks = events.flatMap((e) => (e.type === "block" ? [e.block] : []));
  const nextTests = upcoming.filter((t) => t.startsAt >= from);

  return (
    <>
      <TodayInbox
        user={user}
        drafts={drafts.map((p) => ({
          id: p.id,
          title: p.title,
          blocks: p.blocks.length,
        }))}
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s plan</CardTitle>
            <CardDescription>Study blocks from your calendar.</CardDescription>
            <CardAction>
              <Button asChild size="sm" variant="outline">
                <Link href="/calendar?view=agenda">Calendar</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {blocks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No study blocks today.{" "}
                <Link className="underline" href="/calendar">
                  Plan some
                </Link>{" "}
                or ask Claude for a revision plan.
              </p>
            ) : (
              <ul className="band-list">
                {blocks.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 py-2.5">
                    <span className="w-12 shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatTime(b.startsAt, user.timeZone)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {b.subject.name}
                        {b.topic && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · {b.topic.name}
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatDuration(b.actualSeconds)} of{" "}
                        {formatDuration(b.plannedSeconds)} ·{" "}
                        {BLOCK_STATUS_LABELS[b.status]}
                      </span>
                    </span>
                    {b.status !== "DONE" && (
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        aria-label={`Start timer for ${b.subject.name}`}
                      >
                        <Link href={`/timer?block=${b.id}`}>
                          <PlayIcon /> Start
                        </Link>
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Next tests</CardTitle>
            <CardDescription>
              Countdowns to what&apos;s coming up.
            </CardDescription>
            <CardAction>
              <Button asChild size="sm" variant="outline">
                <Link href="/tests">Tests</Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-4">
            {nextTests.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No upcoming tests.{" "}
                <Link className="underline" href="/tests">
                  Add one
                </Link>
                .
              </p>
            ) : (
              <ul className="band-list">
                {nextTests.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/tests/${t.id}`}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <ClipboardCheckIcon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {t.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {t.subject.name} ·{" "}
                          {formatDate(t.startsAt, user.timeZone)}
                        </span>
                      </span>
                      <Badge variant="secondary">{countdown(t.startsAt)}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {completed.length > 0 && (
              <div>
                <p className="mb-1 text-base font-semibold">
                  Recent results
                </p>
                <ul className="grid gap-1">
                  {completed.map((t) => (
                    <li key={t.id} className="flex items-center gap-2 text-sm">
                      <Link
                        href={`/tests/${t.id}`}
                        className="min-w-0 flex-1 truncate hover:underline"
                      >
                        {t.title}
                      </Link>
                      <span
                        className={`font-medium tabular-nums ${scoreTone(t.totals.percent)}`}
                      >
                        {formatPercent(t.totals.percent)}
                      </span>
                      {t.totals.grade && (
                        <Badge variant="outline">{t.totals.grade}</Badge>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export function DraftBanner({
  drafts,
}: {
  drafts: { id: string; title: string; blocks: number }[];
}) {
  return drafts.map((p) => (
    <div
      key={p.id}
      className="flex flex-wrap items-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--card))] p-3.5 pl-4 text-base"
    >
      <SparklesIcon className="size-4 text-primary-text" />
      <span className="flex-1">
        Claude proposed <strong>{p.title}</strong> ({p.blocks} blocks).
      </span>
      <Button asChild size="sm">
        <Link href={`/calendar/plans/${p.id}`}>Review</Link>
      </Button>
    </div>
  ));
}
