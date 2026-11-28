export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? "–" : `${Math.round(value)}%`;
}

export function scorePercent(scoreGained: number, marks: number): number {
  return marks > 0 ? (scoreGained / marks) * 100 : 0;
}

/** Text colour class for a score: red below 50%, amber below 70%, green otherwise. */
export function scoreTone(pct: number | null | undefined): string {
  if (pct === null || pct === undefined) return "text-muted-foreground";
  if (pct < 50) return "text-red-600 dark:text-red-400";
  if (pct < 70) return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
}

export { formatDate, formatDateTime } from "./timezone";
