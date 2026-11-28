"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface ChartPoint {
  label: string;
  average: number;
  questions: number;
}

/** Horizontal bars so long topic names stay readable on a phone. Single series, so no legend. */
export function ScoreChart({ data }: { data: ChartPoint[] }) {
  const height = Math.max(160, data.length * 32 + 40);
  return (
    <div style={{ height }} className="w-full text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 0 }} barCategoryGap={6}>
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(v) => `${v}%`}
            stroke="var(--muted-foreground)"
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={150}
            tickLine={false}
            axisLine={false}
            stroke="var(--muted-foreground)"
            tick={TopicTick}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as ChartPoint;
              return (
                <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-sm">
                  <p className="font-medium">{p.label}</p>
                  <p className="text-muted-foreground">
                    {p.average}% average · {p.questions} question{p.questions === 1 ? "" : "s"}
                  </p>
                </div>
              );
            }}
          />
          <Bar
            dataKey="average"
            fill="var(--chart-1)"
            radius={[0, 4, 4, 0]}
            maxBarSize={20}
            minPointSize={2}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Single-line, truncated axis label (Recharts would otherwise wrap long names). */
function TopicTick({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value: string } }) {
  const v = payload?.value ?? "";
  return (
    <text x={Number(x) - 6} y={Number(y)} dy="0.32em" textAnchor="end" fill="var(--foreground)" fontSize={12}>
      <title>{v}</title>
      {v.length > 22 ? `${v.slice(0, 21)}…` : v}
    </text>
  );
}
