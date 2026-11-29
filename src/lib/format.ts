export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? "–" : `${Math.round(value)}%`;
}

export function scorePercent(scoreGained: number, marks: number): number {
  return marks > 0 ? (scoreGained / marks) * 100 : 0;
}

/** Text colour class for a score: crimson below 50%, ochre below 70%, plain ink otherwise. */
export function scoreTone(pct: number | null | undefined): string {
  if (pct === null || pct === undefined) return "text-muted-foreground";
  if (pct < 50) return "text-destructive";
  if (pct < 70) return "text-warning";
  return "text-foreground";
}

export { formatDate, formatDateTime } from "./timezone";
