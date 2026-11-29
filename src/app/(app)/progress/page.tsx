import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { InsightsSection } from "@/components/progress/insights-section";
import { MasterySection } from "@/components/progress/mastery-section";
import { StudyTimeSection } from "@/components/progress/study-time-section";
import { TestsSection } from "@/components/progress/tests-section";
import { SubjectSwitcher } from "@/components/subject-switcher";
import { QUESTION_SOURCE_LABELS, QUESTION_SOURCES, type QuestionSourceValue } from "@/lib/constants";
import { cn } from "@/lib/utils";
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
        <nav className="inline-flex rounded-lg bg-muted p-1 text-sm" aria-label="Progress views">
          {VIEWS.map((v) => (
            <Link
              key={v.key}
              href={href({ view: v.key })}
              className={cn("rounded-full px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground", view === v.key && "bg-card text-foreground")}
            >
              {v.label}
            </Link>
          ))}
        </nav>
        {(view === "overview" || view === "insights") && (
          <nav className="flex flex-wrap gap-1 text-xs" aria-label="Question source">
            {[null, ...QUESTION_SOURCES].map((s) => (
              <Link
                key={s ?? "all"}
                href={href({ source: s })}
                className={cn("rounded-full bg-muted px-2.5 py-1 text-muted-foreground transition-colors hover:text-foreground", source === s && "bg-foreground text-background hover:text-background")}
              >
                {s ? QUESTION_SOURCE_LABELS[s] : "All sources"}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {view === "overview" && <MasterySection user={user} subjects={subjects} subjectId={subjectId} source={source} />}
      {view === "insights" && <InsightsSection user={user} subjectId={subjectId} source={source} />}
      {view === "time" && <StudyTimeSection user={user} subjectId={subjectId} />}
      {view === "tests" && <TestsSection user={user} subjects={subjects} subjectId={subjectId} />}
    </>
  );
}
