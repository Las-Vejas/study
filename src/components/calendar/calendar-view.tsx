"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon, ClipboardCheckIcon, PlusIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useUser } from "@/components/user-context";
import { addDaysKey, addMonthsKey, formatKey, keyToUtc, monthGridKeys, monthStartKey, weekStartKey } from "@/lib/calendar-dates";
import { BLOCK_STATUS_CLASSES, type CalendarEvent } from "@/lib/calendar-ui";
import { api } from "@/lib/client-api";
import { formatTime } from "@/lib/datetime-input";
import { dayKey } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { AskClaudeButton } from "@/components/claude/ask-claude-button";
import { BlockDialog } from "./block-dialog";
import { EventSheet } from "./event-sheet";
import { TestDialog } from "@/components/tests/test-dialog";
import { subjectColour } from "@/lib/subject-colour";

type View = "month" | "week" | "agenda";
const AGENDA_DAYS = 30;

function rangeFor(view: View, anchor: string): [string, string] {
  if (view === "month") {
    const keys = monthGridKeys(anchor);
    return [keys[0], addDaysKey(keys[41], 1)];
  }
  if (view === "week") {
    const s = weekStartKey(anchor);
    return [s, addDaysKey(s, 7)];
  }
  return [anchor, addDaysKey(anchor, AGENDA_DAYS)];
}

function EventChip({ event, tz, compact, onClick, asSpan }: { event: CalendarEvent; tz: string; compact?: boolean; onClick?: () => void; asSpan?: boolean }) {
  const time = formatTime(event.startsAt, tz);
  const Tag = asSpan ? "span" : "button";
  const tagProps = asSpan ? {} : { type: "button" as const, onClick };
  if (event.type === "test") {
    return (
      <Tag
        {...tagProps}
        className="flex w-full items-center gap-1 truncate rounded-md bg-foreground px-1.5 py-0.5 text-left text-xs font-medium text-background transition-opacity hover:opacity-85"
      >
        <ClipboardCheckIcon className="size-3 shrink-0" />
        <span className="truncate">
          {!compact && `${time} `}
          {event.test.title}
        </span>
      </Tag>
    );
  }
  const b = event.block;
  return (
    <Tag
      {...tagProps}
      className={cn("flex w-full items-center gap-1.5 truncate rounded-md border px-1.5 py-0.5 text-left text-xs", BLOCK_STATUS_CLASSES[b.status])}
    >
      <span className="size-2 shrink-0 rounded-full" style={{ background: subjectColour(b.subject) }} />
      <span className="truncate">
        {!compact && `${time} `}
        {b.topic?.name ?? b.subject.name}
      </span>
    </Tag>
  );
}

export function CalendarView({ initialView, initialDate, draftPlans }: { initialView: View | null; initialDate: string | null; draftPlans: { id: string; title: string; blocks: number }[] }) {
  const { timeZone: tz } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const todayKey = dayKey(new Date(), tz);
  const [view, setView] = useState<View>(initialView ?? "month");
  const [anchor, setAnchor] = useState(initialDate ?? todayKey);
  const [events, setEvents] = useState<CalendarEvent[] | null>(null);
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [creating, setCreating] = useState<{ kind: "block" | "test"; start?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Phones default to the agenda.
  useEffect(() => {
    if (!initialView && window.matchMedia("(max-width: 639px)").matches) setView("agenda"); // eslint-disable-line react-hooks/set-state-in-effect
  }, [initialView]);

  const [fromKey, toKey] = rangeFor(view, anchor);
  const load = useCallback(async () => {
    try {
      const from = keyToUtc(fromKey, tz).toISOString();
      const to = keyToUtc(toKey, tz).toISOString();
      setEvents(await api<CalendarEvent[]>(`/api/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the calendar");
    }
  }, [fromKey, toKey, tz]);

  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [load]);

  function navigate(nextView: View, nextAnchor: string) {
    setView(nextView);
    setAnchor(nextAnchor);
    const p = new URLSearchParams(searchParams);
    p.set("view", nextView);
    p.set("date", nextAnchor);
    router.replace(`${pathname}?${p}`, { scroll: false });
  }

  function step(dir: 1 | -1) {
    if (view === "month") navigate(view, addMonthsKey(monthStartKey(anchor), dir));
    else navigate(view, addDaysKey(anchor, dir * (view === "week" ? 7 : AGENDA_DAYS)));
  }

  const byDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of events ?? []) {
      const k = dayKey(new Date(e.startsAt), tz);
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    return m;
  }, [events, tz]);

  const title =
    view === "month"
      ? formatKey(anchor, { month: "long", year: "numeric" })
      : view === "week"
        ? `Week of ${formatKey(weekStartKey(anchor), { day: "numeric", month: "long", year: "numeric" })}`
        : `From ${formatKey(anchor, { day: "numeric", month: "long" })}`;

  const startAt = (key: string) => new Date(keyToUtc(key, tz).getTime() + 16 * 3600_000).toISOString();

  return (
    <div className="grid gap-4">
      {draftPlans.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[color-mix(in_srgb,var(--primary)_14%,var(--card))] p-3.5 text-base">
          <SparklesIcon className="size-4 text-primary-text" />
          <span className="flex-1">
            Claude proposed <strong>{p.title}</strong> ({p.blocks} block{p.blocks === 1 ? "" : "s"}). Nothing is on your calendar until you accept it.
          </span>
          <Button asChild size="sm">
            <Link href={`/calendar/plans/${p.id}`}>Review</Link>
          </Button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label="Previous" onClick={() => step(-1)}>
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" onClick={() => navigate(view, todayKey)}>
            Today
          </Button>
          <Button variant="outline" size="icon" aria-label="Next" onClick={() => step(1)}>
            <ChevronRightIcon />
          </Button>
        </div>
        <h2 className="order-first w-full truncate text-lg font-semibold sm:order-none sm:w-auto sm:min-w-0 sm:flex-1">{title}</h2>
        <ToggleGroup className="order-2 sm:order-none" type="single" variant="outline" size="sm" value={view} onValueChange={(v) => v && navigate(v as View, anchor)} aria-label="Calendar view">
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="agenda">Agenda</ToggleGroupItem>
        </ToggleGroup>
        <AskClaudeButton className="order-2 sm:order-none" kind="plan" label="Plan with Claude" variant="outline" size="sm" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="order-1 ml-auto sm:order-none sm:ml-0">
              <PlusIcon /> New
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setCreating({ kind: "block" })}>Study block</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setCreating({ kind: "test" })}>Test</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {view === "month" && (
        <div className="overflow-hidden">
          <div className="grid grid-cols-7 gap-1 text-center text-sm text-muted-foreground">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthGridKeys(anchor).map((k) => {
              const inMonth = k.slice(0, 7) === anchor.slice(0, 7);
              const list = byDay.get(k) ?? [];
              return (
                <div
                  key={k}
                  className={cn("min-h-24 rounded-lg bg-card p-1.5", !inMonth && "bg-muted/40 text-muted-foreground")}
                  onDoubleClick={() => setCreating({ kind: "block", start: startAt(k) })}
                >
                  <div className={cn("mb-1 ml-auto w-fit rounded-full px-1.5 text-right figures text-lg leading-tight", k === todayKey ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                    {Number(k.slice(8))}
                  </div>
                  <div className="grid gap-0.5">
                    {list.slice(0, 3).map((e) => (
                      <EventChip key={e.id} event={e} tz={tz} compact onClick={() => setSelected(e)} />
                    ))}
                    {list.length > 3 && (
                      <button type="button" className="text-left text-xs text-muted-foreground hover:underline" onClick={() => navigate("week", k)}>
                        +{list.length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "week" && (
        <div className="grid gap-2 md:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDaysKey(weekStartKey(anchor), i)).map((k) => (
            <div key={k} className={cn("min-h-40 rounded-xl bg-card p-2", k === todayKey && "bg-[color-mix(in_srgb,var(--primary)_10%,var(--card))]")}>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className={cn("font-medium", k === todayKey && "text-primary-text")}>{formatKey(k, { weekday: "short", day: "numeric" })}</span>
                <button type="button" aria-label={`Add a block on ${k}`} className="text-muted-foreground hover:text-foreground" onClick={() => setCreating({ kind: "block", start: startAt(k) })}>
                  <PlusIcon className="size-3.5" />
                </button>
              </div>
              <div className="grid gap-1">
                {(byDay.get(k) ?? []).map((e) => (
                  <EventChip key={e.id} event={e} tz={tz} onClick={() => setSelected(e)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "agenda" && (
        <div className="grid gap-4">
          {events && events.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Nothing planned in the next {AGENDA_DAYS} days.</p>}
          {Array.from({ length: AGENDA_DAYS }, (_, i) => addDaysKey(anchor, i))
            .filter((k) => byDay.has(k))
            .map((k) => (
              <section key={k}>
                <h3 className={cn("mb-2 text-sm font-medium", k === todayKey && "text-primary-text")}>
                  {k === todayKey ? "Today, " : ""}
                  {formatKey(k, { weekday: "long", day: "numeric", month: "long" })}
                </h3>
                <ul className="grid gap-1.5">
                  {(byDay.get(k) ?? []).map((e) => (
                    <li key={e.id}>
                      <button type="button" onClick={() => setSelected(e)} className="flex w-full items-center gap-3 rounded-xl bg-card p-3 text-left transition-colors hover:bg-muted/50">
                        <span className="w-24 shrink-0 text-xs text-muted-foreground tabular-nums">
                          {formatTime(e.startsAt, tz)}–{formatTime(e.endsAt, tz)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <EventChip event={e} tz={tz} compact asSpan />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}

      <EventSheet event={selected} onClose={() => setSelected(null)} onChanged={load} />
      {creating?.kind === "block" && <BlockDialog open onOpenChange={(o) => !o && setCreating(null)} defaultStart={creating.start} onSaved={load} />}
      {creating?.kind === "test" && <TestDialog open onOpenChange={(o) => !o && setCreating(null)} defaultStart={creating.start} onSaved={load} />}
    </div>
  );
}
