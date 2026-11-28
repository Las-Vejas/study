import type { BlockStatus } from "./study";

export const BLOCK_STATUS_LABELS: Record<BlockStatus, string> = {
  PROPOSED: "Proposed",
  PLANNED: "Planned",
  DONE: "Done",
  PARTLY_DONE: "Partly done",
  SKIPPED: "Skipped",
};

export const BLOCK_STATUS_CLASSES: Record<BlockStatus, string> = {
  PROPOSED: "border-dashed border-primary/60 bg-primary/5 text-primary",
  PLANNED: "border-border bg-card",
  DONE: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100",
  PARTLY_DONE: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100",
  SKIPPED: "border-border bg-muted text-muted-foreground line-through",
};

/** Client-side shapes of the calendar API. */
export interface BlockItem {
  id: string;
  subjectId: string;
  topicId: string | null;
  testId: string | null;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  notes: string | null;
  seriesId: string | null;
  proposed: boolean;
  planId: string | null;
  manualStatus: string | null;
  status: BlockStatus;
  actualSeconds: number;
  plannedSeconds: number;
  subject: { id: string; name: string; colour: string | null };
  topic: { id: string; number: number; name: string } | null;
  test: { id: string; title: string } | null;
}

export interface TestItem {
  id: string;
  subjectId: string;
  title: string;
  kind: "SCHOOL_TEST" | "MOCK" | "EXAM" | "PAST_PAPER";
  startsAt: string;
  durationMinutes: number | null;
  location: string | null;
  notes: string | null;
  status: "upcoming" | "completed";
  subject: { id: string; name: string; colour: string | null };
  papers: { id: string; code: string; name: string }[];
  topics: { id: string; number: number; name: string }[];
  maxMarks: number | null;
  totals: { score: number | null; maxMarks: number | null; percent: number | null; grade: string | null; hasResult: boolean };
}

export type CalendarEvent =
  | { type: "block"; id: string; startsAt: string; endsAt: string; block: BlockItem }
  | { type: "test"; id: string; startsAt: string; endsAt: string; test: TestItem };
