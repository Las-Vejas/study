import { describe, expect, it } from "vitest";
import { bracketTopics, bracketTopicsSchema, missingTopics, topicListsFrom } from "@/lib/bracket-topics";
import lists from "@/lib/bracket-topics.json";
import { SEED_SUBJECTS } from "@/lib/seed-data";
import { SUBJECT_PRESETS } from "@/lib/subject-presets";

const ids = (topics: { name: string }[]) => topics.map((t, i) => ({ id: String(i), name: t.name }));

describe("Bracket's topics", () => {
  it("has usable lists: names fit, and none is there twice", () => {
    for (const code of Object.keys(lists)) {
      const names = bracketTopics(code).map((t) => t.name);
      expect(names.length, code).toBeGreaterThan(0);
      expect(new Set(names).size, code).toBe(names.length);
      expect(names.every((n) => n.trim() === n && n.length > 0 && n.length <= 200), code).toBe(true);
    }
  });

  it("numbers them in order and knows nothing about other syllabuses", () => {
    expect(bracketTopics(" 9709 ")[0]).toEqual({ number: 1, name: "P1: Quadratics", level: "AS" });
    expect(bracketTopics("1234")).toEqual([]);
    expect(missingTopics(null, [])).toEqual([]);
  });

  it("leaves out what a subject already has, also under another name", () => {
    expect(missingTopics("9700", []).length).toBe(bracketTopics("9700").length);
    expect(missingTopics("9700", ids(bracketTopics("9700")))).toEqual([]);
    const physics = missingTopics("9702", ids(SEED_SUBJECTS[0].topics)).map((t) => t.name);
    expect(physics).toContain("Practical skills (Paper 3)");
    expect(physics).not.toContain("Capacitors");
    expect(physics).not.toContain("Units and uncertainty");
  });

  it("uses the lists Bracket sent instead, without topics that are no longer examined", () => {
    const topic = { id: "x", papers: [1], until: null };
    const sent = {
      subjects: [
        {
          syllabus: "9702",
          name: "Physics",
          hidden: false,
          topics: [
            { ...topic, name: "Units and uncertainty", level: "AS" },
            { ...topic, name: "Communication (old syllabus)", level: "A2", until: 2021 },
            { ...topic, name: "Brand new", level: "All" },
          ],
        },
      ],
    };
    const lists = topicListsFrom(bracketTopicsSchema.parse(sent));
    expect(lists).toEqual({ "9702": [["Units and uncertainty", "AS"], ["Brand new", null]] });
    expect(missingTopics("9702", ids([{ name: "Physical quantities and units" }]), lists)).toEqual([{ number: 2, name: "Brand new", level: null }]);
    expect(bracketTopics("9709", lists)).toEqual([]);
    expect(bracketTopicsSchema.safeParse({ subjects: [] }).success).toBe(false);
  });

  it("fills the subjects offered to new users", () => {
    const maths = SUBJECT_PRESETS.find((p) => p.code === "9709")!;
    expect(maths.topics.length).toBe(bracketTopics("9709").length);
    expect(SUBJECT_PRESETS.find((p) => p.code === "9702")!.topics.length).toBe(26);
  });
});
