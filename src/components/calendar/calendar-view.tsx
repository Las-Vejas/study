"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarPlusIcon, ChevronLeftIcon, ChevronRightIcon, ClipboardCheckIcon, PlusIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Screen } from "@/components/screen";
import { Thumb } from "@/components/thumb";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/components/user-context";
import { addDaysKey, formatKey, keyToUtc, monthGridKeys, stepMonthKey, weekStartKey } from "@/lib/calendar-dates";
import { BLOCK_STATUS_CLASSES, BLOCK_STATUS_LABELS, type CalendarEvent } from "@/lib/calendar-ui";
import { api } from "@/lib/client-api";
import { formatTime } from "@/lib/datetime-input";
import { dayKey } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import { AskClaudeButton } from "@/components/claude/ask-claude-button";
import { BlockDialog } from "./block-dialog";
import { EventDialog } from "./event-dialog";
import { TestDialog } from "@/components/tests/test-dialog";
import { subjectColour } from "@/lib/subject-colour";

type View = "month" | "week" | "agenda";
const AGENDA_DAYS = 30;

function rangeFor(view: View, anchor: string, todayKey: string): [string, string] {
  if (view === "month") {
    const keys = monthGridKeys(anchor, todayKey);
    return [keys[0], addDaysKey(keys[41], 1)];
  }
  if (view === "week") {
    const s = weekStartKey(anchor);
    return [s, addDaysKey(s, 7)];
  }
  return [anchor, addDaysKey(anchor, AGENDA_DAYS)];
}

function EventChip({ event, tz, compact, onClick }: { event: CalendarEvent; tz: string; compact?: boolean; onClick?: () => void }) {
  const test = event.type === "test";
  const { subject } = test ? event.test : event.block;
  const title = test ? event.test.title : (event.block.topic?.name ?? subject.name);
  const time = formatTime(event.startsAt, tz);
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${time} ${title}`}
      className={cn(
        "flex w-full min-w-0 gap-1.5 rounded-[7px] px-1.5 py-1 text-left text-[13px] leading-tight transition-[scale] duration-field-press active:scale-97",
        test ? "bg-field-ink text-field-sheet" : BLOCK_STATUS_CLASSES[event.block.status],
      )}
    >
      <span aria-hidden className="w-[3px] shrink-0 self-stretch rounded-full" style={{ background: test ? "currentColor" : subjectColour(subject) }} />
      <span className="min-w-0">
        {!compact && <span className="block opacity-75">{time}</span>}
        <span className="block truncate font-[550]">{title}</span>
      </span>
    </button>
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

  const [fromKey, toKey] = rangeFor(view, anchor, todayKey);
  // Month view on today runs forward from this week, so it has no single month.
  const fromToday = view === "month" && anchor === todayKey;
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
    if (view === "month") navigate(view, stepMonthKey(anchor, todayKey, dir));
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

  const count = (type: CalendarEvent["type"], one: string) => {
    const n = (events ?? []).filter((e) => e.type === type && (view !== "month" || fromToday || dayKey(new Date(e.startsAt), tz).startsWith(anchor.slice(0, 7)))).length;
    return `${n} ${one}${n === 1 ? "" : "s"}`;
  };
  const title =
    view === "month" && !fromToday
      ? formatKey(anchor, { month: "long", year: "numeric" })
      : view === "week"
        ? `Week of ${formatKey(weekStartKey(anchor), { day: "numeric", month: "long" })}`
        : `From ${formatKey(fromKey, { day: "numeric", month: "long" })}`;

  const startAt = (key: string) => new Date(keyToUtc(key, tz).getTime() + 16 * 3600_000).toISOString();

  return (
    <Screen
      title={title}
      detail={events ? `${count("block", "study block")}, ${count("test", "test")}` : " "}
      actions={
        <>
          <Button variant="outline" size="icon" aria-label="Previous" onClick={() => step(-1)}>
            <ChevronLeftIcon />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next" onClick={() => step(1)}>
            <ChevronRightIcon />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <PlusIcon /> New
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onSelect={() => setCreating({ kind: "block" })}>
                <CalendarPlusIcon /> Study block
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setCreating({ kind: "test" })}>
                <ClipboardCheckIcon /> Test
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Thumb current="[aria-pressed=true]" role="group" aria-label="Calendar view" className="flex rounded-xl bg-muted p-1 max-sm:w-full">
          {(["month", "week", "agenda"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => navigate(v, anchor)}
              className="h-9 flex-1 rounded-md px-4 font-[550] text-muted-foreground capitalize transition-colors aria-pressed:text-foreground"
            >
              {v}
            </button>
          ))}
        </Thumb>
        <Button variant="ghost" onClick={() => navigate(view, todayKey)}>
          Today
        </Button>
        <AskClaudeButton className="ml-auto" kind="plan" label="Plan with Claude" variant="ghost" />
      </div>

      {draftPlans.map((p) => (
        <div key={p.id} className="mb-5 flex items-center gap-3 rounded-xl bg-muted py-2.5 pr-2.5 pl-3.5">
          <SparklesIcon aria-hidden className="text-primary-text" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-[550]">{p.title}</span>
            <span className="block text-xs text-muted-foreground">
              Claude proposed {p.blocks} block{p.blocks === 1 ? "" : "s"}. They are not on your calendar yet.
            </span>
          </span>
          <Button asChild size="sm">
            <Link href={`/calendar/plans/${p.id}`}>Review</Link>
          </Button>
        </div>
      ))}

      {error && <p className="mb-4 text-destructive">{error}</p>}

      {view === "month" && (
        <div className="-mx-3 md:mx-0">
          <div aria-hidden className="grid grid-cols-7 text-xs text-muted-foreground">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="px-1.5 pb-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthGridKeys(anchor, todayKey).map((k, i) => {
              const inMonth = fromToday || k.slice(0, 7) === anchor.slice(0, 7);
              const named = fromToday && (i === 0 || k.endsWith("-01"));
              const list = byDay.get(k) ?? [];
              return (
                <div
                  key={k}
                  className={cn("min-h-20 min-w-0 border-t border-field-line px-0.5 pt-1.5 pb-2 md:min-h-[118px] md:px-1", !inMonth && "opacity-45")}
                  onDoubleClick={() => setCreating({ kind: "block", start: startAt(k) })}
                >
                  <div className={cn("mb-1 grid h-7 w-fit min-w-7 place-items-center rounded-full px-1 whitespace-nowrap", named && "max-md:px-0.5 max-md:text-[13px] md:px-2", k === todayKey && "bg-primary font-[550] text-primary-foreground")}>
                    {named ? formatKey(k, { day: "numeric", month: "short" }) : Number(k.slice(8))}
                  </div>
                  {/* On phones a day is too narrow for words: dots there, and a tap opens that week. */}
                  <button
                    type="button"
                    aria-label={`${list.length} on ${formatKey(k, { day: "numeric", month: "long" })}`}
                    className="flex min-h-8 w-full flex-wrap content-start gap-1 px-1 md:hidden"
                    onClick={() => navigate("week", k)}
                  >
                    {list.slice(0, 6).map((e) => (
                      <span
                        key={e.id}
                        className={cn("h-1.5 rounded-full", e.type === "test" ? "w-4" : "w-1.5")}
                        style={{ background: e.type === "test" ? "var(--field-ink)" : subjectColour(e.block.subject) }}
                      />
                    ))}
                  </button>
                  <div className="hidden gap-[3px] md:grid">
                    {list.slice(0, 3).map((e) => (
                      <EventChip key={e.id} event={e} tz={tz} compact onClick={() => setSelected(e)} />
                    ))}
                    {list.length > 3 && (
                      <button type="button" className="px-1.5 text-left text-[13px] text-muted-foreground hover:underline" onClick={() => navigate("week", k)}>
                        {list.length - 3} more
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
        <div className="grid md:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDaysKey(weekStartKey(anchor), i)).map((k) => (
            <div key={k} className="min-w-0 border-t border-field-line py-3 md:min-h-72 md:px-1 md:py-2">
              <div className="mb-2 flex items-center justify-between">
                <span className={cn("rounded-full px-2 py-0.5 font-[550]", k === todayKey && "bg-primary text-primary-foreground")}>
                  {formatKey(k, { weekday: "short", day: "numeric" })}
                </span>
                <Button size="icon-xs" variant="ghost" aria-label={`Add a block on ${formatKey(k, { weekday: "long", day: "numeric", month: "long" })}`} onClick={() => setCreating({ kind: "block", start: startAt(k) })}>
                  <PlusIcon />
                </Button>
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
        <div className="grid gap-7">
          {events && events.length === 0 && <p className="py-8 text-center text-muted-foreground">Nothing planned in the next {AGENDA_DAYS} days.</p>}
          {Array.from({ length: AGENDA_DAYS }, (_, i) => addDaysKey(anchor, i))
            .filter((k) => byDay.has(k))
            .map((k) => (
              <section key={k}>
                <h2 className="mb-1 text-[17px]">
                  {k === todayKey ? "Today, " : ""}
                  {formatKey(k, { weekday: "long", day: "numeric", month: "long" })}
                </h2>
                <ul className="rows">
                  {(byDay.get(k) ?? []).map((e) => {
                    const test = e.type === "test";
                    const { subject } = test ? e.test : e.block;
                    return (
                      <li key={e.id}>
                        <button type="button" onClick={() => setSelected(e)} className="group flex w-full items-center gap-3.5 py-2.5 text-left">
                          <span className="w-11 shrink-0 text-muted-foreground">{formatTime(e.startsAt, tz)}</span>
                          <span aria-hidden className="h-9 w-1 shrink-0 rounded-full" style={{ background: subjectColour(subject) }} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-[550] group-hover:underline">{test ? e.test.title : (e.block.topic?.name ?? subject.name)}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {subject.name}, until {formatTime(e.endsAt, tz)}
                            </span>
                          </span>
                          {test ? (
                            <Badge variant="accent">Test</Badge>
                          ) : (
                            e.block.status !== "PLANNED" && <span className="text-xs text-muted-foreground">{BLOCK_STATUS_LABELS[e.block.status]}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
        </div>
      )}

      <EventDialog event={selected} onClose={() => setSelected(null)} onChanged={load} />
      {creating?.kind === "block" && <BlockDialog open onOpenChange={(o) => !o && setCreating(null)} defaultStart={creating.start} onSaved={load} />}
      {creating?.kind === "test" && <TestDialog open onOpenChange={(o) => !o && setCreating(null)} defaultStart={creating.start} onSaved={load} />}
    </Screen>
  );
}
