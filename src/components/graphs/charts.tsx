"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;
const vars = (v: Vars) => v;

/** Graphs inside grow in once, when you first see them. After that they only move when their numbers change. */
export function Grow({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.2 });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [seen]);
  return (
    <div ref={ref} className={cn("grow-in", className)} data-in={seen || undefined}>
      {children}
    </div>
  );
}

/** A thin bar for a share of something. `at` staggers it in a list, from 0 to 1. */
export function Meter({ percent, at = 0, label, className }: { percent: number; at?: number; label?: string; className?: string }) {
  return (
    <div
      className={cn("meter", className)}
      {...(label ? { role: "progressbar", "aria-label": label, "aria-valuenow": Math.round(percent), "aria-valuemin": 0, "aria-valuemax": 100 } : { "aria-hidden": true })}
    >
      <div style={vars({ "--at": at, width: `${Math.max(0, Math.min(100, percent))}%` })} />
    </div>
  );
}

const edge = (i: number, n: number) => (i < n / 4 ? "first" : i >= n * 0.75 ? "last" : "");

function Axis({ labels, className }: { labels: (string | undefined)[]; className?: string }) {
  return (
    <div aria-hidden className={cn("mt-1.5 flex gap-0.5 text-xs text-muted-foreground", className)}>
      {labels.map((l, i) => (
        <span key={i} className={cn("min-w-0 flex-1 whitespace-nowrap", i === labels.length - 1 && "flex justify-end", l && i > 0 && i < labels.length - 1 && labels.length > 7 && "flex justify-center")}>
          {l}
        </span>
      ))}
    </div>
  );
}

export interface BarPoint {
  v: number;
  tip: string;
  label?: string;
  /** A second amount, drawn behind the first: what was planned. */
  behind?: number;
}

/** Bars over time. Each one says what it is when you point at it. */
export function Bars({ data, label, height = 130 }: { data: BarPoint[]; label: string; height?: number }) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.v, d.behind ?? 0)));
  return (
    <Grow>
      <div role="img" aria-label={label} className="flex items-stretch gap-0.5" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className={cn("tip flex min-w-0 flex-1 items-end", edge(i, data.length))} data-tip={d.tip} style={vars({ "--at": i / data.length })}>
            {d.behind !== undefined && (
              <div className="bar absolute inset-x-0 bottom-0 rounded-[3px] bg-field-sunk" style={{ height: `${(d.behind / max) * 100}%` }} />
            )}
            <div
              className={cn("bar relative min-h-[3px] w-full rounded-[3px]", d.v ? "bg-[linear-gradient(var(--field-accent-glow),var(--field-accent)_60%)] bg-bottom" : "bg-input")}
              style={{ height: `${(d.v / max) * 100}%`, backgroundSize: `100% ${height}px` }}
            />
          </div>
        ))}
      </div>
      <Axis labels={data.map((d) => d.label)} />
    </Grow>
  );
}

/** A percentage over time. Points without a value are skipped, and the line goes straight past them. */
export function Line({
  data,
  label,
  height = 160,
  empty = "Two results are needed to draw a line.",
}: {
  data: { v: number | null; tip: string; label?: string }[];
  label: string;
  height?: number;
  empty?: string;
}) {
  const known = data.flatMap((d, i) => (d.v == null ? [] : [{ i, v: d.v }]));
  if (known.length < 2) return <p className="text-muted-foreground">{empty}</p>;
  const lo = Math.max(0, Math.floor((Math.min(...known.map((p) => p.v)) - 4) / 10) * 10);
  const x = (i: number) => ((i + 0.5) / data.length) * 100;
  const y = (v: number) => 100 - ((v - lo) / (100 - lo)) * 100;
  const line = known.map((p, k) => `${k ? "L" : "M"}${x(p.i).toFixed(2)} ${y(p.v).toFixed(2)}`).join("");
  const end = known[known.length - 1];
  const dot = "absolute -m-[5px] size-2.5 rounded-full bg-primary shadow-[0_0_0_3px_var(--field-sheet)]";
  return (
    <Grow>
      <div className="relative ml-11" style={{ height }} role="img" aria-label={label}>
        {[100, (100 + lo) / 2, lo].map((v) => (
          <div key={v} aria-hidden className="absolute inset-x-0 -ml-11 flex h-0 items-center gap-2 text-xs text-muted-foreground" style={{ top: `${y(v)}%` }}>
            <span className="w-9">{Math.round(v)}%</span>
            <span className="h-px flex-1 bg-field-line" />
          </div>
        ))}
        {/* Another period is another line: draw it again. */}
        <div key={data.length} className="line-draw absolute inset-0">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full! overflow-visible">
            <path className="fill-primary/14" d={`${line}L${x(end.i)} 100L${x(known[0].i)} 100Z`} />
            <path className="fill-none stroke-primary" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" d={line} />
          </svg>
          <i className={dot} style={{ left: `${x(end.i)}%`, top: `${y(end.v)}%` }} />
        </div>
        <div className="absolute inset-0 flex">
          {data.map((d, i) => (
            <div key={i} className={cn("tip group/point min-w-0 flex-1", edge(i, data.length))} data-tip={d.tip}>
              {d.v != null && <b className={cn(dot, "left-1/2 opacity-0 group-hover/point:opacity-100")} style={{ top: `${y(d.v)}%` }} />}
            </div>
          ))}
        </div>
      </div>
      <Axis labels={data.map((d) => d.label)} className="mt-3 ml-11" />
    </Grow>
  );
}

/** One row per thing, with a bar and a number. */
export function MeterRows({ rows }: { rows: { key: string; label: React.ReactNode; percent: number; value: React.ReactNode }[] }) {
  return (
    <Grow className="grid gap-3">
      {rows.map((r, i) => (
        <div key={r.key} className="grid grid-cols-[minmax(0,1.3fr)_2fr_auto] items-center gap-3">
          <span className="truncate">{r.label}</span>
          <Meter percent={r.percent} at={i / rows.length} />
          <span className="min-w-12 text-right">{r.value}</span>
        </div>
      ))}
    </Grow>
  );
}
