import { describe, expect, it } from "vitest";
import { monthGridKeys, stepMonthKey } from "@/lib/calendar-dates";

describe("month view", () => {
  it("runs six weeks from this week when opened on today", () => {
    const keys = monthGridKeys("2026-12-30", "2026-12-30");
    expect(keys).toHaveLength(42);
    expect(keys[0]).toBe("2026-12-28");
    expect(keys[41]).toBe("2027-02-07");
  });

  it("covers the whole month on any other day", () => {
    const keys = monthGridKeys("2026-12-01", "2026-12-30");
    expect(keys[0]).toBe("2026-11-30");
    expect(keys).toContain("2026-12-31");
  });

  it("steps back from today to the whole of this month, then to the month before", () => {
    expect(stepMonthKey("2026-12-28", "2026-12-28", -1)).toBe("2026-12-01");
    expect(stepMonthKey("2026-12-01", "2026-12-28", -1)).toBe("2026-11-01");
  });

  it("skips this month going back when today's weeks already start with it", () => {
    expect(stepMonthKey("2026-12-01", "2026-12-01", -1)).toBe("2026-11-01");
    expect(stepMonthKey("2026-12-04", "2026-12-04", -1)).toBe("2026-11-01");
  });

  it("steps forward to the next month", () => {
    expect(stepMonthKey("2026-12-28", "2026-12-28", 1)).toBe("2027-01-01");
    expect(stepMonthKey("2026-11-01", "2026-12-28", 1)).toBe("2026-12-01");
  });
});
