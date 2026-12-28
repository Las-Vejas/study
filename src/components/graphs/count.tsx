"use client";

import { useEffect, useRef } from "react";

const plain = (n: number) => Math.round(n).toLocaleString("en-GB");
const DURATION = 700;

/** A number that counts from what it last showed (0 at first) to `value`. */
export function Count({ value, format = plain }: { value: number; format?: (n: number) => string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const text = useRef(format);
  useEffect(() => {
    text.current = format;
  });
  useEffect(() => {
    const put = (n: number) => {
      shown.current = n;
      if (el.current) el.current.textContent = text.current(n);
    };
    const from = shown.current;
    if (from === value || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      put(value);
      return;
    }
    let start: number | null = null;
    let raf = requestAnimationFrame(function step(t) {
      start ??= t;
      const at = Math.min(1, (t - start) / DURATION);
      put(from + (value - from) * (1 - (1 - at) ** 4));
      if (at < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [value]);
  // The real number is there for screen readers from the start.
  return (
    <>
      <span ref={el} aria-hidden>
        {format(0)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
