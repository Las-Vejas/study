"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface TrendPoint {
  weekStart: string;
  questions: number;
  averagePercent: number | null;
}

function weekLabel(key: string) {
  const d = new Date(`${key}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

function TooltipBox({ point }: { point: TrendPoint }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm">
      <p className="font-medium">Week of {weekLabel(point.weekStart)}</p>
      <p className="text-muted-foreground">
        {point.averagePercent === null ? "No questions" : `${point.averagePercent}% average`} · {point.questions} question
        {point.questions === 1 ? "" : "s"}
      </p>
    </div>
  );
}

/**
 * Two small charts sharing the same weeks: average score (line) and number of
 * questions (bars). Separate charts rather than one with two y-axes.
 */
export function TrendChart({ data }: { data: TrendPoint[] }) {
  const points = data.map((d) => ({ ...d, label: weekLabel(d.weekStart) }));
  return (
    <div className="grid gap-4 text-xs">
      <div>
        <p className="mb-1 text-muted-foreground">Average score</p>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              {/* Band scale puts each point over the centre of the matching bar below. */}
              <XAxis dataKey="label" scale="band" tickLine={false} axisLine={false} stroke="var(--muted-foreground)" interval="preserveStartEnd" />
              <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} stroke="var(--muted-foreground)" />
              <Tooltip
                cursor={{ stroke: "var(--border)" }}
                content={({ active, payload }) => (active && payload?.length ? <TooltipBox point={payload[0].payload as TrendPoint} /> : null)}
              />
              <Line
                type="linear"
                dataKey="averagePercent"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={{ r: 4, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div>
        <p className="mb-1 text-muted-foreground">Questions logged</p>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 4, right: 12, bottom: 0, left: -12 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} stroke="var(--muted-foreground)" interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="var(--muted-foreground)" />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                content={({ active, payload }) => (active && payload?.length ? <TooltipBox point={payload[0].payload as TrendPoint} /> : null)}
              />
              <Bar dataKey="questions" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
