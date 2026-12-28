"use client";

import { useId } from "react";
import { compileExpression, parseGraph, type GraphSpec } from "@/lib/quiz-figures";

// Series colours are theme tokens with distinct lightness, so lines stay apart in both themes and every accent.
const COLOURS = ["var(--primary-text)", "var(--foreground)", "var(--positive)", "var(--warning)", "var(--muted-foreground)"];
const W = 560;
const PAD = { top: 16, right: 18, bottom: 44, left: 54 };
const SAMPLES = 480;

/** Round tick steps: 1, 2, 2.5 or 5 times a power of ten, about `target` ticks across the range. */
function niceStep(range: number, target: number) {
  const raw = range / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}

function ticks(min: number, max: number, step: number) {
  const out: number[] = [];
  const first = Math.ceil(min / step - 1e-9) * step;
  for (let v = first; v <= max + step * 1e-9 && out.length < 60; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

function fmt(v: number) {
  const r = Math.round(v * 1e6) / 1e6;
  return Math.abs(r) >= 1e5 || (Math.abs(r) < 1e-3 && r !== 0) ? r.toExponential(1) : String(r).replace("-", "−");
}

function padRange(lo: number, hi: number): [number, number] {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [-10, 10];
  if (lo === hi) return [lo - 1, hi + 1];
  const pad = (hi - lo) * 0.08;
  return [lo - pad, hi + pad];
}

function ranges(spec: GraphSpec, fns: { f: (x: number) => number; domain?: [number, number] }[]) {
  const cats = spec.x?.categories;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const s of spec.series ?? []) {
    for (const [x, y] of s.points) {
      xs.push(x);
      ys.push(y);
    }
  }
  for (const p of spec.points ?? []) {
    xs.push(p.x);
    ys.push(p.y);
  }
  for (const l of spec.lines ?? []) {
    if (l.x !== undefined) xs.push(l.x);
    if (l.y !== undefined) ys.push(l.y);
  }
  let [x0, x1]: [number, number] = cats ? [-0.6, cats.length - 0.4] : xs.length ? padRange(Math.min(...xs), Math.max(...xs)) : [-10, 10];
  if (!cats && !xs.length && fns.some((f) => f.domain)) {
    const d = fns.filter((f) => f.domain).flatMap((f) => f.domain!);
    [x0, x1] = [Math.min(...d), Math.max(...d)];
  }
  if (spec.x?.min !== undefined) x0 = spec.x.min;
  if (spec.x?.max !== undefined) x1 = spec.x.max;

  // y from the data and the function values over the x range (ignoring wild values near asymptotes).
  const fy: number[] = [];
  for (const { f, domain } of fns) {
    const a = Math.max(x0, domain?.[0] ?? -Infinity);
    const b = Math.min(x1, domain?.[1] ?? Infinity);
    for (let i = 0; i <= 200; i++) {
      const v = f(a + ((b - a) * i) / 200);
      if (Number.isFinite(v)) fy.push(v);
    }
  }
  if (fy.length) {
    fy.sort((p, q) => p - q);
    ys.push(fy[Math.floor(fy.length * 0.02)], fy[Math.ceil(fy.length * 0.98) - 1]);
  }
  const hasBars = spec.series?.some((s) => s.type === "bar");
  let [y0, y1] = ys.length ? padRange(Math.min(...ys, hasBars ? 0 : Infinity), Math.max(...ys, hasBars ? 0 : -Infinity)) : [-10, 10];
  if (hasBars && Math.min(...ys) >= 0) y0 = 0;
  if (spec.y?.min !== undefined) y0 = spec.y.min;
  if (spec.y?.max !== undefined) y1 = spec.y.max;
  if (y0 >= y1) y1 = y0 + 1;
  return { x0, x1, y0, y1 };
}

/** Draws a ```graph block. Pure SVG in the page's colours, so it follows light/dark and the accent. */
export function QuizGraph({ source }: { source: string }) {
  const clipId = useId().replace(/:/g, "");
  const parsed = parseGraph(source);
  if (!parsed.ok) return <FigureError kind="graph" error={parsed.error} source={source} />;
  const spec = parsed.spec;

  const fns = (spec.functions ?? []).map((f) => ({ ...f, f: compileExpression(f.fn) }));
  const { x0, x1, y0, y1 } = ranges(spec, fns);
  const H = Math.round(W / (spec.aspect ?? 1.6));
  const pw = W - PAD.left - PAD.right;
  const ph = H - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + ((x - x0) / (x1 - x0)) * pw;
  const sy = (y: number) => PAD.top + ph - ((y - y0) / (y1 - y0)) * ph;
  const cats = spec.x?.categories;
  const xTicks = cats ? cats.map((_, i) => i) : ticks(x0, x1, spec.x?.step ?? niceStep(x1 - x0, 8));
  const yTicks = ticks(y0, y1, spec.y?.step ?? niceStep(y1 - y0, 6));
  const axisX = y0 <= 0 && y1 >= 0 ? sy(0) : sy(y0);
  const axisY = !cats && x0 <= 0 && x1 >= 0 ? sx(0) : sx(x0);
  const grid = spec.grid ?? true;

  // Function paths, broken where the function is undefined or jumps (asymptotes).
  const curves = fns.map((fn) => {
    const a = Math.max(x0, fn.domain?.[0] ?? -Infinity);
    const b = Math.min(x1, fn.domain?.[1] ?? Infinity);
    let d = "";
    let prev: number | null = null;
    for (let i = 0; i <= SAMPLES; i++) {
      const x = a + ((b - a) * i) / SAMPLES;
      const y = fn.f(x);
      if (!Number.isFinite(y) || (prev !== null && Math.abs(y - prev) > (y1 - y0) * 2)) {
        prev = Number.isFinite(y) ? y : null;
        if (!Number.isFinite(y)) continue;
        d += `M${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
        continue;
      }
      d += `${prev === null ? "M" : "L"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
      prev = y;
    }
    return d;
  });

  const barSeries = (spec.series ?? []).filter((s) => s.type === "bar");
  const slot = cats ? pw / cats.length : pw / Math.max(8, (spec.series?.[0]?.points.length ?? 8) * 1.5);
  const barW = Math.min(48, (slot * 0.7) / Math.max(1, barSeries.length));

  const legend = [
    ...fns.map((f, i) => ({ label: f.label, colour: COLOURS[i % COLOURS.length], dashed: f.dashed })),
    ...(spec.series ?? []).map((s, i) => ({ label: s.label, colour: COLOURS[(fns.length + i) % COLOURS.length], dashed: s.dashed })),
  ].filter((l) => l.label);

  const label = spec.title ?? [spec.y?.label, spec.x?.label].filter(Boolean).join(" against ") ?? "Graph";

  return (
    <figure className="my-3 first:mt-0 last:mb-0">
      {spec.title && <figcaption className="mb-1 text-[0.9em] font-[550]">{spec.title}</figcaption>}
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-[640px] rounded-xl bg-muted/50" role="img" aria-label={label || "Graph"} fontSize={13}>
        <defs>
          <clipPath id={clipId}>
            <rect x={PAD.left} y={PAD.top} width={pw} height={ph} />
          </clipPath>
        </defs>
        {grid &&
          !cats &&
          xTicks.map((t) => <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={PAD.top} y2={PAD.top + ph} stroke="currentColor" strokeOpacity={0.08} />)}
        {grid && yTicks.map((t) => <line key={`gy${t}`} x1={PAD.left} x2={PAD.left + pw} y1={sy(t)} y2={sy(t)} stroke="currentColor" strokeOpacity={0.08} />)}
        <line x1={PAD.left} x2={PAD.left + pw} y1={axisX} y2={axisX} stroke="currentColor" strokeOpacity={0.55} />
        {!cats && <line x1={axisY} x2={axisY} y1={PAD.top} y2={PAD.top + ph} stroke="currentColor" strokeOpacity={0.55} />}
        {xTicks.map((t, i) => (
          <text key={`tx${t}`} x={sx(t)} y={PAD.top + ph + 18} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
            {cats ? cats[i] : fmt(t)}
          </text>
        ))}
        {yTicks.map((t) => (
          <text key={`ty${t}`} x={PAD.left - 8} y={sy(t) + 4} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
            {fmt(t)}
          </text>
        ))}
        {spec.x?.label && (
          <text x={PAD.left + pw / 2} y={H - 6} textAnchor="middle" fill="currentColor" fontWeight={600}>
            {spec.x.label}
          </text>
        )}
        {spec.y?.label && (
          <text x={14} y={PAD.top + ph / 2} textAnchor="middle" fill="currentColor" fontWeight={600} transform={`rotate(-90 14 ${PAD.top + ph / 2})`}>
            {spec.y.label}
          </text>
        )}

        <g clipPath={`url(#${clipId})`}>
          {(spec.lines ?? []).map((l, i) =>
            l.x !== undefined ? (
              <line key={`l${i}`} x1={sx(l.x)} x2={sx(l.x)} y1={PAD.top} y2={PAD.top + ph} stroke="currentColor" strokeOpacity={0.6} strokeDasharray={l.dashed === false ? undefined : "5 4"} />
            ) : (
              <line key={`l${i}`} x1={PAD.left} x2={PAD.left + pw} y1={sy(l.y!)} y2={sy(l.y!)} stroke="currentColor" strokeOpacity={0.6} strokeDasharray={l.dashed === false ? undefined : "5 4"} />
            ),
          )}
          {barSeries.map((s, bi) => {
            const colour = COLOURS[(fns.length + (spec.series ?? []).indexOf(s)) % COLOURS.length];
            return s.points.map(([x, y], i) => {
              const cx = sx(x) - (barW * barSeries.length) / 2 + bi * barW;
              const top = Math.min(sy(y), sy(Math.max(y0, 0)));
              return <rect key={`b${bi}-${i}`} x={cx} y={top} width={barW - 2} height={Math.abs(sy(y) - sy(Math.max(y0, 0)))} rx={3} fill={colour} />;
            });
          })}
          {curves.map((d, i) => (
            <path key={`f${i}`} d={d} fill="none" stroke={COLOURS[i % COLOURS.length]} strokeWidth={2.5} strokeLinejoin="round" strokeDasharray={fns[i].dashed ? "7 5" : undefined} />
          ))}
          {(spec.series ?? []).map((s, si) => {
            if (s.type === "bar") return null;
            const colour = COLOURS[(fns.length + si) % COLOURS.length];
            return (
              <g key={`s${si}`}>
                {s.type === "line" && (
                  <polyline
                    points={s.points.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" ")}
                    fill="none"
                    stroke={colour}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeDasharray={s.dashed ? "7 5" : undefined}
                  />
                )}
                {s.points.map(([x, y], i) => (
                  <circle key={i} cx={sx(x)} cy={sy(y)} r={s.type === "scatter" ? 4 : 3} fill={colour} />
                ))}
              </g>
            );
          })}
        </g>
        {(spec.points ?? []).map((p, i) => (
          <g key={`p${i}`}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={4.5} fill="var(--primary)" stroke="var(--card)" strokeWidth={1.5} />
            {p.label && (
              <text x={sx(p.x) + 8} y={sy(p.y) - 8} fill="currentColor" fontWeight={600}>
                {p.label}
              </text>
            )}
          </g>
        ))}
        {(spec.lines ?? []).map((l, i) =>
          l.label ? (
            <text key={`ll${i}`} x={l.x !== undefined ? sx(l.x) + 6 : PAD.left + pw - 4} y={l.x !== undefined ? PAD.top + 14 : sy(l.y!) - 6} textAnchor={l.x !== undefined ? "start" : "end"} fill="currentColor" fillOpacity={0.8}>
              {l.label}
            </text>
          ) : null,
        )}
      </svg>
      {legend.length > 0 && (
        <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.85em] text-muted-foreground">
          {legend.map((l, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <svg width="18" height="6" aria-hidden>
                <line x1="0" x2="18" y1="3" y2="3" stroke={l.colour} strokeWidth="3" strokeDasharray={l.dashed ? "5 3" : undefined} />
              </svg>
              {l.label}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

/** Draws an ```svg block as an image: scripts and external files in it never run or load. */
export function QuizDrawing({ svg, alt }: { svg: string; alt?: string }) {
  return (
    <figure className="my-3 first:mt-0 last:mb-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
        alt={alt || "Drawing"}
        className="h-auto max-h-[28rem] w-full max-w-[640px] rounded-xl bg-white object-contain p-3"
      />
    </figure>
  );
}

export function FigureError({ kind, error, source }: { kind: string; error: string; source: string }) {
  return (
    <div className="my-3 rounded-xl bg-[color-mix(in_oklab,var(--destructive)_12%,var(--field-sheet))] p-3 text-[0.85em]" role="note">
      <p className="font-[550]">This {kind} could not be drawn</p>
      <p className="mt-1 text-muted-foreground">{error}</p>
      <details className="mt-2">
        <summary className="-my-2 cursor-pointer rounded-md py-2 text-muted-foreground focus-visible:outline-2">Show source</summary>
        <pre className="mt-2 max-h-48 overflow-auto font-mono text-[0.9em] whitespace-pre-wrap">{source}</pre>
      </details>
    </div>
  );
}
