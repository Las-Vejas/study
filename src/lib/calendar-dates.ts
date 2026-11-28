// Calendar grids work on "YYYY-MM-DD" day keys in the user's time zone.
import { addDaysKey } from "./study";
import { zonedTimeToUtc } from "./timezone";

export { addDaysKey };

const parts = (key: string) => key.split("-").map(Number) as [number, number, number];

export function weekdayOfKey(key: string): number {
  const [y, m, d] = parts(key);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Monday of the key's week. */
export function weekStartKey(key: string): string {
  return addDaysKey(key, -((weekdayOfKey(key) + 6) % 7));
}

export function monthStartKey(key: string): string {
  return `${key.slice(0, 7)}-01`;
}

export function addMonthsKey(key: string, months: number): string {
  const [y, m] = parts(key);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return d.toISOString().slice(0, 10);
}

/** 6 weeks of day keys covering the month, starting on a Monday. */
export function monthGridKeys(key: string): string[] {
  const start = weekStartKey(monthStartKey(key));
  return Array.from({ length: 42 }, (_, i) => addDaysKey(start, i));
}

export function keyToUtc(key: string, timeZone: string): Date {
  const [y, m, d] = parts(key);
  return zonedTimeToUtc(y, m, d, timeZone);
}

export function formatKey(key: string, opts: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = parts(key);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}
