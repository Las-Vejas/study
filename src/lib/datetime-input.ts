// <input type="datetime-local"> works in wall-clock time. These convert between
// that and real instants in the user's own time zone (which may differ from
// the device's).
import { zonedParts, zonedTimeToUtc } from "./timezone";

const pad = (n: number) => String(n).padStart(2, "0");

export function toLocalInput(date: Date | string, timeZone: string): string {
  const p = zonedParts(new Date(date), timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

export function fromLocalInput(value: string, timeZone: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m.map(Number);
  return zonedTimeToUtc(y, mo, d, timeZone, h, mi);
}

export function toDateInput(date: Date | string, timeZone: string): string {
  return toLocalInput(date, timeZone).slice(0, 10);
}

export function formatTime(date: Date | string, timeZone: string): string {
  return new Date(date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
}
