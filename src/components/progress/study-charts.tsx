"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDuration } from "@/lib/timer";

function Tip({ title, seconds }: { title: string; seconds: number }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm">
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground">{formatDuration(seconds)} studied</p>
    </div>
  );
}

const dayLabel = (key: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

/** Minutes studied per day or per week (one series, bars). */
export function StudyBars({ data, unit }: { data: { key: string; seconds: number }[]; unit: "day" | "week" }) {
  const points = data.map((d) => ({
    ...d,
    minutes: Math.round(d.seconds / 60),
    label: dayLabel(d.key, unit === "day" ? { day: "numeric", month: "short" } : { day: "numeric", month: "short" }),
    title: unit === "day" ? dayLabel(d.key, { weekday: "long", day: "numeric", month: "long" }) : `Week of ${dayLabel(d.key, { day: "numeric", month: "long" })}`,
  }));
  return (
    <div className="h-48 text-xs">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} stroke="var(--muted-foreground)" interval="preserveStartEnd" minTickGap={16} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="var(--muted-foreground)" tickFormatter={(v) => `${v}m`} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            content={({ active, payload }) =>
              active && payload?.length ? <Tip title={payload[0].payload.title} seconds={payload[0].payload.seconds} /> : null
            }
          />
          <Bar dataKey="minutes" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
