import type { Metadata } from "next";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { NewTestButton } from "@/components/tests/test-actions";
import { Badge } from "@/components/ui/badge";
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
      <Link href={`/tests/${t.id}`} className="group flex items-center gap-3.5 py-3">
        <span aria-hidden className="h-9 w-1 shrink-0 rounded-full" style={{ background: subjectColour(t.subject) }} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-[550] group-hover:underline">{t.title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {t.subject.name}, {TEST_KIND_LABELS[t.kind]}, {formatDateTime(t.startsAt, tz)}
          </span>
        </span>
        {t.status === "completed" ? (
          <span className="text-right">
            <span className={`block font-[550] ${scoreTone(t.totals.percent)}`}>{formatPercent(t.totals.percent)}</span>
            <span className="block text-xs text-muted-foreground">
              {t.totals.score}/{t.totals.maxMarks}
              {t.totals.grade && `, ${t.totals.grade}`}
            </span>
          </span>
        ) : (
          <Badge variant={t.startsAt < new Date() ? "accent" : "outline"}>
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
  const next = upcoming.find((t) => t.startsAt >= new Date());
  return (
    <Screen title="Tests" detail={next ? `Next: ${next.title}, ${countdown(next.startsAt).toLowerCase()}` : "School tests, mocks, exams and past papers"} actions={<NewTestButton />}>
      {all.length === 0 ? (
        <EmptyState title="No tests yet" description="Add your next test to see a countdown on Today and plan revision for it." />
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <Section title="Upcoming">
            {upcoming.length === 0 ? <p className="text-muted-foreground">Nothing coming up.</p> : <ul className="rows">{upcoming.map((t) => <Row key={t.id} t={t} tz={user.timeZone} />)}</ul>}
          </Section>
          <Section title="Results">
            {completed.length === 0 ? <p className="text-muted-foreground">No results yet.</p> : <ul className="rows">{completed.map((t) => <Row key={t.id} t={t} tz={user.timeZone} />)}</ul>}
          </Section>
        </div>
      )}
    </Screen>
  );
}
