import { describe, expect, it } from "vitest";
import { dayKey, formatDate, isValidTimeZone, resolveTimeZone, startOfWeek, weekKey, zonedTimeToUtc } from "@/lib/timezone";

describe("time zones", () => {
  it("validates and falls back to UTC", () => {
    expect(isValidTimeZone("Europe/London")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(resolveTimeZone(null)).toBe("UTC");
    expect(resolveTimeZone("Nope/Nope")).toBe("UTC");
  });

  it("converts local wall-clock time to UTC, including daylight saving", () => {
    expect(zonedTimeToUtc(2026, 1, 12, "Europe/London").toISOString()).toBe("2026-01-12T00:00:00.000Z"); // GMT
    expect(zonedTimeToUtc(2026, 7, 13, "Europe/London").toISOString()).toBe("2026-07-12T23:00:00.000Z"); // BST
    expect(zonedTimeToUtc(2026, 11, 23, "Asia/Kolkata").toISOString()).toBe("2026-11-22T18:30:00.000Z");
    expect(zonedTimeToUtc(2026, 11, 23, "America/New_York").toISOString()).toBe("2026-11-23T05:00:00.000Z");
  });

  it("starts the week on Monday 00:00 in the user's time zone", () => {
    // Sunday 23:30 UTC = Monday 05:00 in Kolkata, so Kolkata is already in the new week.
    const t = new Date("2026-11-29T23:30:00Z");
    expect(startOfWeek(t, "UTC").toISOString()).toBe("2026-11-23T00:00:00.000Z");
    expect(startOfWeek(t, "Asia/Kolkata").toISOString()).toBe("2026-11-29T18:30:00.000Z");
    // Monday 02:00 UTC is still Sunday evening in New York.
    const m = new Date("2026-11-30T02:00:00Z");
    expect(startOfWeek(m, "America/New_York").toISOString()).toBe("2026-11-23T05:00:00.000Z");
    // London: Monday 19 Oct is still in summer time (BST, UTC+1); Monday 26 Oct is after the clocks go back.
    expect(startOfWeek(new Date("2026-10-21T12:00:00Z"), "Europe/London").toISOString()).toBe("2026-10-18T23:00:00.000Z");
    expect(startOfWeek(new Date("2026-10-28T12:00:00Z"), "Europe/London").toISOString()).toBe("2026-10-26T00:00:00.000Z");
  });

  it("formats days and dates in the time zone", () => {
    const d = new Date("2026-11-29T23:30:00Z");
    expect(dayKey(d, "UTC")).toBe("2026-11-29");
    expect(dayKey(d, "Asia/Kolkata")).toBe("2026-11-30");
    expect(formatDate(d, "Asia/Kolkata")).toBe("30 Nov 2026");
  });

  it("gives the Monday of a date's week, across daylight saving and new year", () => {
    const t = new Date("2026-11-29T23:30:00Z"); // already Monday in Kolkata
    expect(weekKey(t, "UTC")).toBe("2026-11-23");
    expect(weekKey(t, "Asia/Kolkata")).toBe("2026-11-30");
    expect(weekKey(new Date("2026-10-25T23:30:00Z"), "Europe/London")).toBe("2026-10-19");
    expect(weekKey(new Date("2027-01-01T12:00:00Z"), "Europe/London")).toBe("2026-12-28");
  });

  it("shows invalid dates as text instead of throwing", () => {
    expect(formatDate("not a date")).toBe("Invalid Date");
  });

  it("builds one formatter per zone, not one per date", () => {
    const Real = Intl.DateTimeFormat;
    let built = 0;
    Intl.DateTimeFormat = class extends Real {
      constructor(...args: ConstructorParameters<typeof Real>) {
        super(...args);
        built++;
      }
    } as typeof Real;
    try {
      for (let i = 0; i < 100; i++) dayKey(new Date(i * 86_400_000), "Pacific/Auckland");
    } finally {
      Intl.DateTimeFormat = Real;
    }
    expect(built).toBe(1);
  });
});
