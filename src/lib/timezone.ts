// Time zone helpers built on Intl, so "this week" and dates follow the user's
// own time zone rather than the server's (which is UTC in the container).

export const DEFAULT_TIME_ZONE = "UTC";

export function isValidTimeZone(tz: string | null | undefined): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(tz: string | null | undefined): string {
  return isValidTimeZone(tz) ? tz : DEFAULT_TIME_ZONE;
}

interface ZonedParts {
  year: number;
  month: number; // 1-12
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0 = Sunday
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Building an Intl.DateTimeFormat costs far more than using one, and the stats
// format thousands of dates per page, so each formatter is built once and kept.
const formatters = new Map<string, Intl.DateTimeFormat>();
const MAX_FORMATTERS = 500;

function formatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let fmt = formatters.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, options);
    if (formatters.size >= MAX_FORMATTERS) formatters.clear();
    formatters.set(key, fmt);
  }
  return fmt;
}

/** British date text. Give the parts to show (day, hour, …) in `options`. */
export function formatWith(d: Date | string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "Invalid Date" : formatter("en-GB", options).format(date);
}

export function zonedParts(date: Date, timeZone: string): ZonedParts {
  const fmt = formatter("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    weekday: "short",
    hourCycle: "h23",
  });
  const out: ZonedParts = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0, weekday: -1 };
  for (const { type, value } of fmt.formatToParts(date)) {
    if (type === "weekday") out.weekday = WEEKDAYS.indexOf(value);
    else if (type in out) out[type as keyof ZonedParts] = Number(value);
  }
  return out;
}

/** Offset of `timeZone` from UTC at `date`, in milliseconds (e.g. +1h for BST). */
function offsetMs(date: Date, timeZone: string): number {
  const p = zonedParts(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** The UTC instant of a wall-clock time in `timeZone`. */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  timeZone: string,
  hour = 0,
  minute = 0,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  // Two passes handle the change of offset around daylight saving switches.
  let result = guess - offsetMs(new Date(guess), timeZone);
  result = guess - offsetMs(new Date(result), timeZone);
  return new Date(result);
}

/** Start of the current week: Monday 00:00 in the given time zone. */
export function startOfWeek(now: Date, timeZone: string = DEFAULT_TIME_ZONE): Date {
  const p = zonedParts(now, timeZone);
  const daysSinceMonday = (p.weekday + 6) % 7;
  const monday = new Date(Date.UTC(p.year, p.month - 1, p.day - daysSinceMonday));
  return zonedTimeToUtc(monday.getUTCFullYear(), monday.getUTCMonth() + 1, monday.getUTCDate(), timeZone);
}

/** The Monday of the week `date` falls in, in the time zone, as "YYYY-MM-DD". */
export function weekKey(date: Date, timeZone: string): string {
  const p = zonedParts(date, timeZone);
  return new Date(Date.UTC(p.year, p.month - 1, p.day - ((p.weekday + 6) % 7))).toISOString().slice(0, 10);
}

/** Calendar day in the time zone, as "YYYY-MM-DD". */
export function dayKey(date: Date, timeZone: string): string {
  const p = zonedParts(date, timeZone);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function formatDate(d: Date | string, timeZone: string = DEFAULT_TIME_ZONE): string {
  return formatWith(d, { day: "numeric", month: "short", year: "numeric", timeZone });
}

export function formatDateTime(d: Date | string, timeZone: string = DEFAULT_TIME_ZONE): string {
  return formatWith(d, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
}

/** All IANA zones the runtime knows, for the settings picker. */
export function listTimeZones(): string[] {
  const zones = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  return zones.includes("UTC") ? zones : ["UTC", ...zones];
}
