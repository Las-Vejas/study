"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const FRAME = 1000 / 60;

/** Draws the strips and moves them to new heights. Nothing runs once they have settled. */
class Field {
  private canvas: HTMLCanvasElement;
  private to: number[] = [];
  private now: number[] = [];
  private speed: number[] = [];
  private wait: number[] = [];
  private at: number | null = null;
  private lens = 0; // where the wide strips are
  private wide = 0; // how wide they are, 0 to 1
  private raf = 0;
  private last = 0;
  private left = 0;
  private still = matchMedia('(prefers-reduced-motion: reduce)');
  private seen: ResizeObserver;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.seen = new ResizeObserver(() => this.draw());
    this.seen.observe(canvas);
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.seen.disconnect(); }

  set(values: number[]) {
    const n = values.length, old = this.now;
    this.to = values;
    // another period has another number of strips: keep the shape and let it settle into the new one
    this.now = this.still.matches ? [...values] : values.map((_, i) => (old.length ? old[Math.floor((i / n) * old.length)] : 0));
    this.speed = values.map(() => 0);
    this.wait = values.map((_, i) => (i / n) * 18);
    this.run();
  }
  look(at: number | null) {
    if (at != null && this.at == null) this.lens = at;
    this.at = at;
    this.run();
  }
  private run() {
    if (this.raf) return;
    this.last = 0; this.left = FRAME;
    this.raf = requestAnimationFrame(this.frame);
  }
  private frame = (t: number) => {
    this.raf = 0;
    // the same speed on 60 and 120 Hz screens
    if (this.last) this.left += Math.min(100, t - this.last);
    this.last = t;
    let busy = true;
    while (this.left >= FRAME && busy) { this.left -= FRAME; busy = this.step(); }
    this.draw();
    if (busy) this.raf = requestAnimationFrame(this.frame);
  };
  private step() {
    let busy = false;
    const want = this.at == null ? 0 : 1, k = this.still.matches ? 1 : 0.22;
    this.wide += (want - this.wide) * k;
    if (Math.abs(want - this.wide) > 0.004) busy = true; else this.wide = want;
    if (this.at != null) {
      const gap = this.at - this.lens;
      this.lens += gap * (this.still.matches ? 1 : 0.35);
      if (Math.abs(gap) > 0.02) busy = true;
    }
    this.to.forEach((to, i) => {
      if (this.wait[i] > 0) { this.wait[i]--; busy = true; return; }
      this.speed[i] = (this.speed[i] + (to - this.now[i]) * 0.11) * 0.7;
      this.now[i] += this.speed[i];
      if (Math.abs(to - this.now[i]) > 0.001 || Math.abs(this.speed[i]) > 0.001) busy = true; else this.now[i] = to;
    });
    return busy;
  }
  private draw() {
    const c = this.canvas, W = c.clientWidth, H = c.clientHeight, x = c.getContext('2d');
    if (!W || !H || !x) return;
    const z = Math.min(3, devicePixelRatio || 1), w = Math.round(W * z), h = Math.round(H * z);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.setTransform(w / W, 0, 0, h / H, 0, 0);
    x.clearRect(0, 0, W, H);
    const light = x.createLinearGradient(0, 0, 0, H);
    light.addColorStop(0, '#fff');
    light.addColorStop(1, 'rgb(255 255 255 / 0.62)');
    const size = this.now.map((_, i) => 1 + this.wide * 2.6 * Math.exp(-(((i - this.lens) / 2) ** 2)));
    const all = size.reduce((a, b) => a + b, 0), gap = W > 500 ? 2 : 1.4;
    const near = this.at == null ? -1 : Math.round(this.at);
    const ink = getComputedStyle(c).color;
    let X = 0;
    for (let i = 0; i < size.length; i++) {
      const u = (size[i] / all) * W, b = Math.max(u - gap, u * 0.7), l = X + (u - b) / 2, r = Math.min(b / 2, 5);
      const strip = (tall: number) => { x.beginPath(); x.roundRect(l, H - tall, b, tall, Math.min(r, tall / 2)); x.fill(); };
      x.fillStyle = i === near ? ink : '#fff';
      x.globalAlpha = i === near ? 0.2 : 0.16;
      strip(H);
      if (this.now[i] > 0.004) {
        x.fillStyle = i === near ? ink : light;
        x.globalAlpha = 1;
        strip(clamp(this.now[i], 0.03, 1) * H);
      }
      X += u;
    }
    x.globalAlpha = 1;
  }
}

/** Field Live's strips of light, on the app's colour. Drag across them, or use the arrow keys, to read one. */
export function Strips({ values, label, read, onLook, className }: {
  values: number[]; label: string; read: (i: number) => string; onLook: (i: number | null) => void; className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field>(null);
  const [at, setAt] = useState<number | null>(null);
  const n = values.length;
  useEffect(() => {
    const f = new Field(canvas.current!);
    field.current = f;
    return () => { f.stop(); field.current = null; };
  }, []);
  const key = values.join();
  useEffect(() => { field.current?.set(key ? key.split(',').map(Number) : []); }, [key]);

  const look = (i: number | null) => { if (i === at) return; setAt(i); onLook(i); field.current?.look(i); };
  const point = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    look(clamp(Math.floor(((e.clientX - r.left) / r.width) * n), 0, n - 1));
  };
  return (
    <div
      className={cn("relative cursor-ew-resize touch-pan-y rounded-lg select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-4", className)}
      onPointerMove={point} onPointerDown={point} onPointerLeave={() => look(null)} onPointerCancel={() => look(null)}
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      <input
        type="range" min={0} max={Math.max(0, n - 1)} value={Math.min(at ?? n - 1, n - 1)} aria-label={label} aria-valuetext={n ? read(Math.min(at ?? n - 1, n - 1)) : undefined}
        className="pointer-events-none absolute inset-0 size-full opacity-0" onChange={(e) => look(Number(e.target.value))} onBlur={() => look(null)}
      />
    </div>
  );
}
