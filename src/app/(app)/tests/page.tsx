import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { NewTestButton } from "@/components/tests/test-actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent, scoreTone } from "@/lib/format";
import { countdown, TEST_KIND_LABELS } from "@/lib/grades";
import { formatDateTime } from "@/lib/timezone";
import { requireUser } from "@/server/auth";
import { listTests, type TestView } from "@/server/services/tests";
import { subjectColour } from "@/lib/subject-colour";

export const metadata: Metadata = { title: "Tests" };

function Row({ t, tz }: { t: TestView; tz: string }) {
  return (
    <li>
      <Link href={`/tests/${t.id}`} className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-muted/50">
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: subjectColour(t.subject) }} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{t.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {t.subject.name} · {TEST_KIND_LABELS[t.kind]} · {formatDateTime(t.startsAt, tz)}
          </span>
        </span>
        {t.status === "completed" ? (
          <span className="text-right">
            <span className={`block text-sm font-semibold tabular-nums ${scoreTone(t.totals.percent)}`}>{formatPercent(t.totals.percent)}</span>
            <span className="block text-xs text-muted-foreground tabular-nums">
              {t.totals.score}/{t.totals.maxMarks}
              {t.totals.grade && ` · ${t.totals.grade}`}
            </span>
          </span>
        ) : (
          <Badge variant={t.startsAt < new Date() ? "outline" : "secondary"}>
            {t.startsAt < new Date() ? "Add result" : countdown(t.startsAt)}
          </Badge>
        )}
      </Link>
    </li>
  );
}

export default async function TestsPage() {
  const user = await requireUser();
  const all = await listTests(user.id, { status: "all" });
  const upcoming = all.filter((t) => t.status === "upcoming").sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const completed = all.filter((t) => t.status === "completed");
  return (
    <>
      <PageHeader title="Tests" description="School tests, mocks, real exams and self-set past papers.">
        <NewTestButton />
      </PageHeader>
      {all.length === 0 ? (
        <EmptyState title="No tests yet" description="Add your next test to see a countdown on Today and plan revision for it." action={<NewTestButton />} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming</CardTitle>
            </CardHeader>
            <CardContent>
              {upcoming.length === 0 ? <p className="text-sm text-muted-foreground">Nothing coming up.</p> : <ul className="band-list">{upcoming.map((t) => <Row key={t.id} t={t} tz={user.timeZone} />)}</ul>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Results</CardTitle>
            </CardHeader>
            <CardContent>
              {completed.length === 0 ? <p className="text-sm text-muted-foreground">No results yet.</p> : <ul className="band-list">{completed.map((t) => <Row key={t.id} t={t} tz={user.timeZone} />)}</ul>}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
