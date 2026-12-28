"use client";

import { useState } from "react";
import Link from "next/link";
import { Strips } from "@/components/graphs/strips";
import { Screen } from "@/components/screen";
import { Thumb } from "@/components/thumb";
import { formatDuration } from "@/lib/timer";

export interface ProgressAnswer {
  key: string;
  href: string;
  label: string;
  value: React.ReactNode;
  note: string;
  active: boolean;
}

const dayName = (key: string) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** Study time per day as strips on the colour, then four short answers. Each one opens its own graphs below. */
export function ProgressScreen({
  subject,
  daily,
  answers,
  children,
}: {
  subject: string | null;
  daily: { day: string; seconds: number }[];
  answers: ProgressAnswer[];
  children: React.ReactNode;
}) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...daily.map((d) => d.seconds));
  const total = daily.reduce((sum, d) => sum + d.seconds, 0);
  const read = (i: number) => (daily[i].seconds ? `${formatDuration(daily[i].seconds)} studied` : "Nothing studied");
  const day = at === null ? null : daily[at];
  return (
    <Screen
      title={day ? dayName(day.day) : (subject ?? "Progress")}
      detail={at !== null && day ? read(at) : `${formatDuration(total)} in the last 30 days`}
      graph={
        total > 0 && (
          <Strips
            values={daily.map((d) => d.seconds / max)}
            label="Study time per day"
            read={(i) => `${dayName(daily[i].day)}, ${read(i)}`}
            onLook={setAt}
            className="mb-5 h-[92px] w-full flex-none md:order-last md:mb-0 md:h-[122px] md:w-[56%]"
          />
        )
      }
    >
      <Thumb
        current="[aria-current=page]"
        aria-label="Progress views"
        className="-mx-3 mb-7 grid grid-cols-2 gap-y-1 [--thumb-shadow:none] [--thumb:var(--field-sunk)] lg:grid-cols-4 lg:gap-x-2"
      >
        {answers.map((a) => (
          <Link
            key={a.key}
            href={a.href}
            scroll={false}
            transitionTypes={["day"]}
            aria-current={a.active ? "page" : undefined}
            className="min-w-0 rounded-xl px-3 py-2.5 transition-[scale] duration-field-press active:scale-98"
          >
            <span className="block text-xs text-muted-foreground">{a.label}</span>
            <span className="figures block truncate text-[23px] leading-snug lg:text-[26px]">{a.value}</span>
            <span className="block truncate text-xs text-muted-foreground">{a.note}</span>
          </Link>
        ))}
      </Thumb>
      {children}
    </Screen>
  );
}
