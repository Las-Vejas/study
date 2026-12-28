"use client";

import { Grow } from "@/components/graphs/charts";
import { subjectColour } from "@/lib/subject-colour";

export interface SubjectSeries {
  subjectId: string;
  name: string;
  colour: string | null;
  targetPercent: number | null;
  targetGrade: string | null;
  points: { testId: string; title: string; date: string; percent: number; grade: string | null }[];
}

const DAY = 86_400_000;
const day = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const GRID = [100, 75, 50, 25, 0];

/** Test percentage over time, one line per subject, with the target as a dashed line when there is only one. */
export function TestChart({ series }: { series: SubjectSeries[] }) {
  const times = series.flatMap((s) => s.points.map((p) => new Date(p.date).getTime()));
  const from = Math.min(...times) - DAY;
  const to = Math.max(...times) + DAY;
  const x = (date: string) => ((new Date(date).getTime() - from) / (to - from)) * 100;
  const y = (percent: number) => 100 - percent;
  const target = series.length === 1 ? series[0] : null;
  return (
    <Grow>
      <div className="relative ml-11 h-64">
        {GRID.map((v) => (
          <div key={v} aria-hidden className="absolute inset-x-0 -ml-11 flex h-0 items-center gap-2 text-xs text-muted-foreground" style={{ top: `${y(v)}%` }}>
            <span className="w-9">{v}%</span>
            <span className="h-px flex-1 bg-field-line" />
          </div>
        ))}
        {target?.targetPercent != null && (
          <div className="absolute inset-x-0 border-t-2 border-dashed border-input" style={{ top: `${y(target.targetPercent)}%` }}>
            <span className="absolute right-0 bottom-1 text-xs text-muted-foreground">
              Target {target.targetGrade ?? ""} {target.targetPercent}%
            </span>
          </div>
        )}
        <div className="line-draw absolute inset-0">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full! overflow-visible">
            {series.map((s) => (
              <path
                key={s.subjectId}
                className="fill-none"
                stroke={subjectColour(s)}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                d={s.points.map((p, i) => `${i ? "L" : "M"}${x(p.date).toFixed(2)} ${y(p.percent).toFixed(2)}`).join("")}
              />
            ))}
          </svg>
        </div>
        {series.flatMap((s) =>
          s.points.map((p) => (
            <span
              key={p.testId}
              tabIndex={0}
              role="img"
              aria-label={`${p.title}, ${s.name}, ${day(new Date(p.date).getTime())}: ${p.percent}%${p.grade ? `, ${p.grade}` : ""}`}
              className={`tip absolute! -m-3 grid size-6 place-items-center ${x(p.date) < 25 ? "first" : x(p.date) > 75 ? "last" : ""}`}
              data-tip={`${p.title}: ${Math.round(p.percent)}%${p.grade ? `, ${p.grade}` : ""}`}
              style={{ left: `${x(p.date)}%`, top: `${y(p.percent)}%` }}
            >
              <span className="size-2.5 rounded-full shadow-[0_0_0_3px_var(--field-sheet)]" style={{ background: subjectColour(s) }} />
            </span>
          )),
        )}
      </div>
      <div aria-hidden className="mt-3 ml-11 flex justify-between text-xs text-muted-foreground">
        <span>{day(from + DAY)}</span>
        <span>{day(to - DAY)}</span>
      </div>
      {series.length > 1 && (
        <div className="mt-3 ml-11 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {series.map((s) => (
            <span key={s.subjectId} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: subjectColour(s) }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </Grow>
  );
}
