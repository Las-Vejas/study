import type { Metadata } from "next";
import { FilterLinks } from "@/components/filter-links";
import { PageHeader } from "@/components/page-header";
import { InsightsSection } from "@/components/progress/insights-section";
import { MasterySection } from "@/components/progress/mastery-section";
import { StudyTimeSection } from "@/components/progress/study-time-section";
import { TestsSection } from "@/components/progress/tests-section";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { QUESTION_SOURCE_LABELS, QUESTION_SOURCES, type QuestionSourceValue } from "@/lib/constants";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Progress" };

const VIEWS = [
  { key: "overview", label: "Topic mastery" },
  { key: "tests", label: "Tests" },
  { key: "insights", label: "Insights" },
  { key: "time", label: "Study time" },
] as const;

export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const user = await requireUser();
  const sp = await searchParams;
  const subjects = await db.subject.findMany({ where: { userId: user.id }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  const subjectId = typeof sp.subject === "string" && subjects.some((s) => s.id === sp.subject) ? sp.subject : null;
  const view = VIEWS.find((v) => v.key === sp.view)?.key ?? "overview";
  const source = (QUESTION_SOURCES as readonly string[]).includes(String(sp.source)) ? (sp.source as QuestionSourceValue) : null;
  const selected = subjects.find((s) => s.id === subjectId);

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const merged = { subject: subjectId, view, source, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v && !(k === "view" && v === "overview")) p.set(k, v);
    const q = p.toString();
    return q ? `/progress?${q}` : "/progress";
  };

  return (
    <>
      <PageHeader title="Progress" description={`${selected?.name ?? "All subjects"} · times in ${user.timeZone}`}>
        <SubjectSwitcher subjects={subjects} value={subjectId} allowAll />
      </PageHeader>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <FilterLinks
          variant="segmented"
          label="Progress views"
          items={VIEWS.map((v) => ({ key: v.key, href: href({ view: v.key }), label: v.label, active: view === v.key }))}
        />
        {(view === "overview" || view === "insights") && (
          <FilterLinks
            label="Question source"
            items={[null, ...QUESTION_SOURCES].map((s) => ({
              key: s ?? "all",
              href: href({ source: s }),
              label: s ? QUESTION_SOURCE_LABELS[s] : "All sources",
              active: source === s,
            }))}
          />
        )}
      </div>
      {view === "overview" && <MasterySection user={user} subjects={subjects} subjectId={subjectId} source={source} />}
      {view === "insights" && <InsightsSection user={user} subjectId={subjectId} source={source} />}
      {view === "time" && <StudyTimeSection user={user} subjectId={subjectId} />}
      {view === "tests" && <TestsSection user={user} subjects={subjects} subjectId={subjectId} />}
    </>
  );
}
