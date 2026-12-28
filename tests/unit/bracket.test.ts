import { afterEach, describe, expect, it, vi } from "vitest";
import { bracketConnectSchema, bracketPageSchema, changesTo, clientIdOf, entryFrom, findTopic, mistakeFrom, readPaperCode, topicKey } from "@/lib/bracket";
import { SEED_SUBJECTS } from "@/lib/seed-data";
import { seal, unseal } from "@/server/secret-box";

const answer = {
  result: 12, question: 345, syllabus: "9702", code: "9702/42/M/J/23", number: "3", topic: "Circular motion", score: 2, out_of: 5,
  mistakes: ["algebra", "units", "units"], note: " Radians! ", paper_started: "2026-12-01T10:00:00Z", url: "https://bracketpapers.study/mark/12/3",
};

describe("Bracket", () => {
  it("reads paper codes", () => {
    expect(readPaperCode("9702/42/M/J/23")).toEqual({ paper: "P4", paperName: "Paper 4", variant: "Variant 2", session: "June 2023" });
    expect(readPaperCode("9709/12/F/M/21")?.session).toBe("March 2021");
    expect(readPaperCode("something")).toBeNull();
  });

  it("turns an answer into a log entry", () => {
    const [a] = bracketPageSchema.parse({ count: 1, start: 0, answers: [{ ...answer, number: 3, added_later: true }] }).answers;
    expect(clientIdOf(a)).toBe("bracket-12-345");
    expect(entryFrom(a)).toEqual({
      session: "June 2023", variant: "Variant 2", questionNumber: "3", marks: 5, scoreGained: 2, mistakeType: "UNITS", notes: "Radians!", sourceUrl: answer.url,
    });
    expect(entryFrom({ ...a, score: 5 }).mistakeType).toBe("NONE");
    expect(entryFrom({ ...a, url: "javascript:alert(1)" }).sourceUrl).toBeNull();
  });

  it("chooses the most common mistake", () => {
    expect(mistakeFrom([])).toBe("NONE");
    expect(mistakeFrom(["algebra", "knowledge"])).toBe("ALGEBRA_ERROR");
    expect(mistakeFrom(["algebra", "method", "new-in-bracket"])).toBe("OTHER");
  });

  it("follows scores but keeps what the user wrote here", () => {
    const now = entryFrom(answer);
    expect(changesTo(now, now)).toBeNull();
    expect(changesTo({ ...now, mistakeType: "OTHER", notes: "Mine" }, now)).toBeNull();
    expect(changesTo({ ...now, mistakeType: "NONE", notes: null }, now)).toEqual({ mistakeType: "UNITS", notes: "Radians!" });
    expect(changesTo(now, entryFrom({ ...answer, score: 5 }))).toEqual({ marks: 5, scoreGained: 5, mistakeType: "NONE" });
  });

  it("finds the user's own topic", () => {
    const topics = SEED_SUBJECTS[0].topics.map((t) => ({ id: `t${t.number}`, name: t.name }));
    expect(findTopic(topicKey(answer), topics, {})).toEqual({ id: "t12" });
    expect(findTopic("9702|Work, energy & power", topics, {})).toEqual({ id: "t5" });
    expect(findTopic("9701|Circular motion", topics, {})).toEqual({ create: "Circular motion" });
    expect(findTopic(topicKey(answer), topics, { [topicKey(answer)]: "t3" })).toEqual({ id: "t3" });
    expect(findTopic(topicKey(answer), topics, { [topicKey(answer)]: "deleted" })).toEqual({ id: "t12" });
    const maths = [{ id: "own", name: "Series" }, { id: "p3", name: "P3: Series" }];
    expect(findTopic("9709|P1: Series", maths, {})).toEqual({ id: "own" });
    expect(findTopic("9709|P3: Series", maths, {})).toEqual({ id: "p3" });
    expect(findTopic(topicKey({ syllabus: "9702", topic: null }), topics, {})).toEqual({ create: "No topic" });
  });

  it("only accepts something that looks like a key", () => {
    expect(bracketConnectSchema.safeParse({ key: ` bracket_${"a".repeat(43)}\n` }).success).toBe(true);
    expect(bracketConnectSchema.safeParse({ key: "hunter2" }).success).toBe(false);
  });
});

describe("secret box", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("opens only with the same secret and purpose", () => {
    vi.stubEnv("SESSION_SECRET", "a-test-secret-that-is-long-enough");
    const sealed = seal("bracket_key", "a");
    expect(sealed).not.toContain("bracket");
    expect(unseal(sealed, "a")).toBe("bracket_key");
    expect(unseal(sealed, "b")).toBeNull();
    expect(unseal(`${sealed.slice(0, -2)}AA`, "a")).toBeNull();
    vi.stubEnv("SESSION_SECRET", "another-secret-that-is-long-enough");
    expect(unseal(sealed, "a")).toBeNull();
  });
});
