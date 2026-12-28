import type { Metadata } from "next";
import { AutoSync } from "@/components/auto-sync";
import { FilterLinks } from "@/components/filter-links";
import { Count } from "@/components/graphs/count";
import { InsightsSection } from "@/components/progress/insights-section";
import { MasterySection } from "@/components/progress/mastery-section";
import { ProgressScreen } from "@/components/progress/progress-screen";
import { StudyTimeSection } from "@/components/progress/study-time-section";
import { TestsSection } from "@/components/progress/tests-section";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { MISTAKE_LABELS, QUESTION_SOURCE_LABELS, QUESTION_SOURCES, type QuestionSourceValue } from "@/lib/constants";
import { formatDuration } from "@/lib/timer";
import { requireUser } from "@/server/auth";
import { loadInsights, loadStats } from "@/server/data";
import { db } from "@/server/db";
import { getBracket } from "@/server/services/bracket";
import { isRecallStale } from "@/server/services/recall";
import { getStudyStats } from "@/server/services/study-stats";
import { testProgress } from "@/server/services/tests";

export const metadata: Metadata = { title: "Progress" };

const VIEWS = ["overview", "tests", "time", "insights"] as const;

export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const user = await requireUser();
  const sp = await searchParams;
  const subjects = await db.subject.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  const subjectId = typeof sp.subject === "string" && subjects.some((s) => s.id === sp.subject) ? sp.subject : null;
  const view = VIEWS.find((v) => v === sp.view) ?? "overview";
  const source = (QUESTION_SOURCES as readonly string[]).includes(String(sp.source)) ? (sp.source as QuestionSourceValue) : null;
  const [stats, insights, study, tests, bracket, recallStale] = await Promise.all([
    loadStats(user, subjectId, source),
    loadInsights(user, subjectId, source),
    getStudyStats(user, { days: 30, subjectId: subjectId ?? undefined }),
    testProgress(user.id, subjectId),
    getBracket(user.id),
    isRecallStale(user.id),
  ]);
  const lastTest = tests.flatMap((s) => s.points).sort((a, b) => b.date.localeCompare(a.date))[0];
  const weakest = stats.weakestTopics[0];
  const mistake = insights.mistakes[0];

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const merged = { subject: subjectId, view, source, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v && !(k === "view" && v === "overview")) p.set(k, v);
    const q = p.toString();
    return q ? `/progress?${q}` : "/progress";
  };
  const answer = (key: (typeof VIEWS)[number], label: string, value: React.ReactNode, note: string) => ({
    key,
    label,
    value,
    note,
    href: href({ view: key }),
    active: view === key,
  });

  return (
    <ProgressScreen
      subject={subjects.find((s) => s.id === subjectId)?.name ?? null}
      daily={study.daily}
      answers={[
        answer(
          "overview",
          "Topics",
          stats.overall.averagePercent === null ? "–" : <><Count value={stats.overall.averagePercent} />%</>,
          weakest ? `weakest is ${weakest.name}` : "log questions to see this",
        ),
        answer("tests", "Tests", lastTest ? <><Count value={lastTest.percent} />%</> : "–", lastTest ? `last was ${lastTest.title}` : "no results yet"),
        answer("time", "Study time", formatDuration(study.totalSeconds), `${study.sessions} session${study.sessions === 1 ? "" : "s"} in 30 days`),
        answer("insights", "Mistakes", mistake ? MISTAKE_LABELS[mistake.type] : "–", mistake ? `${mistake.share}% of your mistakes` : "none recorded yet"),
      ]}
    >
      {bracket.stale && <AutoSync from="bracket" />}
      {recallStale && <AutoSync from="recall" />}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <SubjectSwitcher subjects={subjects} value={subjectId} allowAll />
        {(view === "overview" || view === "insights") && (
          <FilterLinks
            label="Question source"
            items={[null, ...QUESTION_SOURCES].map((s) => ({
              key: s ?? "all",
              href: href({ source: s }),
              label: s ? QUESTION_SOURCE_LABELS[s] : "All",
              active: source === s,
            }))}
          />
        )}
      </div>
      {view === "overview" && <MasterySection stats={stats} subjects={subjects} subjectId={subjectId} />}
      {view === "insights" && <InsightsSection insights={insights} subjectId={subjectId} />}
      {view === "time" && <StudyTimeSection user={user} stats={study} subjectId={subjectId} />}
      {view === "tests" && <TestsSection user={user} series={tests} subjectId={subjectId} />}
    </ProgressScreen>
  );
}
