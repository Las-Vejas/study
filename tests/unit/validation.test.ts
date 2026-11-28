import { describe, expect, it } from "vitest";
import { fieldErrors, questionSchema } from "@/lib/validation";

const base = {
  subjectId: "s1",
  topicId: "t1",
  session: "June 2023",
  questionNumber: "3(b)",
  marks: 4,
  scoreGained: 2,
};

describe("question score rule", () => {
  it("accepts a score below or equal to the marks", () => {
    expect(questionSchema.safeParse(base).success).toBe(true);
    expect(questionSchema.safeParse({ ...base, scoreGained: 4 }).success).toBe(true);
    expect(questionSchema.safeParse({ ...base, scoreGained: 0 }).success).toBe(true);
  });

  it("rejects a score higher than the marks, on the scoreGained field", () => {
    const result = questionSchema.safeParse({ ...base, scoreGained: 5 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error)).toEqual({ scoreGained: "Score cannot be higher than marks" });
    }
  });

  it("rejects negative scores and zero marks", () => {
    expect(questionSchema.safeParse({ ...base, scoreGained: -1 }).success).toBe(false);
    expect(questionSchema.safeParse({ ...base, marks: 0, scoreGained: 0 }).success).toBe(false);
  });

  it("coerces numeric strings from forms and rejects non-integers", () => {
    const ok = questionSchema.safeParse({ ...base, marks: "6", scoreGained: "6" });
    expect(ok.success && ok.data.marks === 6 && ok.data.scoreGained === 6).toBe(true);
    expect(questionSchema.safeParse({ ...base, marks: "6", scoreGained: "7" }).success).toBe(false);
    expect(questionSchema.safeParse({ ...base, scoreGained: 1.5 }).success).toBe(false);
  });

  it("normalises optional fields", () => {
    const r = questionSchema.parse({ ...base, paperId: "", subtopic: "  ", variant: undefined });
    expect(r.paperId).toBeNull();
    expect(r.subtopic).toBeNull();
    expect(r.variant).toBe("");
    expect(r.mistakeType).toBe("NONE");
  });
});
