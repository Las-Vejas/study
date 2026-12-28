"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Keeps the raised piece behind the current choice, so it slides there when the choice changes (see .thumb in globals.css). */
export function Thumb({ current, className, ...props }: React.ComponentProps<"nav"> & { /** Finds the current choice inside. */ current: string }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const place = () => {
      const on = host.querySelector<HTMLElement>(current);
      if (!on) {
        delete host.dataset.thumb;
        return;
      }
      host.style.setProperty("--thumb-x", `${on.offsetLeft}px`);
      host.style.setProperty("--thumb-y", `${on.offsetTop}px`);
      host.style.setProperty("--thumb-w", `${on.offsetWidth}px`);
      host.style.setProperty("--thumb-h", `${on.offsetHeight}px`);
      host.dataset.thumb = "";
    };
    place();
    const seen = new ResizeObserver(place);
    seen.observe(host);
    return () => seen.disconnect();
  });
  return <nav ref={ref} className={cn("thumb", className)} {...props} />;
}
