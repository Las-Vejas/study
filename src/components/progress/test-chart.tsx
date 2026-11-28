"use client";

import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface SubjectSeries {
  subjectId: string;
  name: string;
  colourIndex: number;
  targetPercent: number | null;
  targetGrade: string | null;
  points: { testId: string; title: string; date: string; percent: number; grade: string | null }[];
}

const fmt = (t: number) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** Test percentage over time, one line per subject, with the target as a dashed line (one subject). */
export function TestChart({ series }: { series: SubjectSeries[] }) {
  const single = series.length === 1 ? series[0] : null;
  return (
    <div className="h-72 text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart margin={{ top: 12, right: 16, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin - 86400000", "dataMax + 86400000"]}
            tickFormatter={fmt}
            tickLine={false}
            axisLine={false}
            stroke="var(--muted-foreground)"
            allowDuplicatedCategory={false}
          />
          <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} stroke="var(--muted-foreground)" />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as { title: string; t: number; percent: number; grade: string | null; subject: string };
              return (
                <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-sm">
                  <p className="font-medium">{p.title}</p>
                  <p className="text-muted-foreground">
                    {p.subject} · {fmt(p.t)} · {p.percent}%{p.grade ? ` · ${p.grade}` : ""}
                  </p>
                </div>
              );
            }}
          />
          {series.length > 1 && <Legend iconType="plainline" wrapperStyle={{ color: "var(--foreground)" }} />}
          {single?.targetPercent != null && (
            <ReferenceLine
              y={single.targetPercent}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              label={{ value: `Target${single.targetGrade ? ` ${single.targetGrade}` : ""} ${single.targetPercent}%`, position: "insideTopRight", fill: "var(--muted-foreground)" }}
            />
          )}
          {series.map((s) => (
            <Line
              key={s.subjectId}
              name={s.name}
              data={s.points.map((p) => ({ ...p, t: new Date(p.date).getTime(), subject: s.name }))}
              dataKey="percent"
              type="linear"
              stroke={`var(--chart-${(s.colourIndex % 5) + 1})`}
              strokeWidth={2}
              dot={{ r: 4, fill: `var(--chart-${(s.colourIndex % 5) + 1})`, stroke: "var(--card)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
