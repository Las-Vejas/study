import { describe, expect, it } from "vitest";
import { CSV_COLUMNS, importRows, parseCsv, toCsv, type ImportStore } from "@/lib/csv";

/** In-memory ImportStore so the importer can be tested without a database. */
function memoryStore() {
  let n = 0;
  const id = () => `id${++n}`;
  const subjects: { id: string; name: string }[] = [];
  const topics: { id: string; subjectId: string; number: number; name: string }[] = [];
  const papers: { id: string; subjectId: string; code: string; name: string }[] = [];
  const questions: Parameters<ImportStore["createQuestion"]>[0][] = [];
  const store: ImportStore = {
    findSubjectByName: async (name) => subjects.find((s) => s.name === name) ?? null,
    upsertSubject: async (d) => {
      const s = subjects.find((x) => x.name === d.name);
      if (s) return s;
      const created = { id: id(), name: d.name };
      subjects.push(created);
      return created;
    },
    findTopic: async (subjectId, number) => topics.find((t) => t.subjectId === subjectId && t.number === number) ?? null,
    upsertTopic: async (d) => {
      const t = topics.find((x) => x.subjectId === d.subjectId && x.number === d.number);
      if (t) {
        t.name = d.name;
        return t;
      }
      const created = { id: id(), ...d };
      topics.push(created);
      return created;
    },
    findPaper: async (subjectId, code) => papers.find((p) => p.subjectId === subjectId && p.code === code) ?? null,
    upsertPaper: async (d) => {
      const created = { id: id(), ...d };
      papers.push(created);
      return created;
    },
    questionExists: async (q) =>
      questions.some((x) => x.topicId === q.topicId && x.questionNumber === q.questionNumber && x.createdAt.getTime() === q.createdAt.getTime()),
    createQuestion: async (q) => {
      questions.push(q);
    },
  };
  return { store, subjects, topics, papers, questions };
}

const header = CSV_COLUMNS.join(",");

/** Build one CSV line from named columns so tests stay readable. */
function row(values: Partial<Record<(typeof CSV_COLUMNS)[number], string>>): string {
  return CSV_COLUMNS.map((c) => values[c] ?? "").join(",");
}

const question = (v: Partial<Record<(typeof CSV_COLUMNS)[number], string>>) =>
  row({ type: "question", subject: "Physics", topic_number: "2", session: "June 2023", marks: "4", score_gained: "2", ...v });

describe("CSV import", () => {
  it("skips bad rows with clear errors and imports the rest", async () => {
    const csv = [
      header,
      row({ type: "subject", subject: "Physics", subject_code: "9702", subject_level: "A Level", subject_colour: "#2563eb" }), // line 2
      row({ type: "subject", subject: "Biology", subject_code: "9700", subject_level: "AS Level" }), // 3
      row({ type: "topic", subject: "Physics", topic_number: "2", topic_name: "Kinematics", topic_level: "AS" }), // 4
      row({ type: "topic", subject: "Biology", topic_number: "1", topic_name: "Cells", topic_level: "AS" }), // 5
      row({ type: "paper", subject: "Physics", paper_code: "P1", paper_name: "Paper 1: Multiple Choice" }), // 6
      question({ paper_code: "P1", variant: "Variant 2", question_number: "3(b)", marks: "4", score_gained: "3", command_word: "Explain", mistake_type: "UNITS", created_at: "2026-11-01T10:00:00.000Z" }), // 7 ok
      question({ question_number: "4", marks: "4", score_gained: "5" }), // 8 score > marks
      question({ question_number: "5", topic_number: "1" }), // 9 topic 1 exists only in Biology
      question({ question_number: "1", subject: "Chemistry" }), // 10 unknown subject
      question({ question_number: "6", paper_code: "P9" }), // 11 unknown paper
      question({ question_number: "7", session: "" }), // 12 missing session
      question({ question_number: "8", mistake_type: "WRONG_TYPE" }), // 13 bad mistake type
      row({ type: "banana", subject: "Physics" }), // 14 unknown row type
      question({ question_number: "9", session: "Nov 2022", marks: "6", score_gained: "1", mistake_type: "algebra error" }), // 15 ok (lenient spelling)
    ].join("\n");

    const { rows, error } = parseCsv(csv);
    expect(error).toBeUndefined();
    const mem = memoryStore();
    const result = await importRows(rows, mem.store);

    expect(result.created).toEqual({ subjects: 2, topics: 2, papers: 1, questions: 2 });
    expect(result.errors.map((e) => e.line)).toEqual([8, 9, 10, 11, 12, 13, 14]);
    expect(result.errors.find((e) => e.line === 8)?.message).toMatch(/Score cannot be higher than marks/);
    expect(result.errors.find((e) => e.line === 9)?.message).toBe("Topic 1 does not exist in Physics");
    expect(result.errors.find((e) => e.line === 10)?.message).toMatch(/Unknown subject "Chemistry"/);
    expect(result.errors.find((e) => e.line === 11)?.message).toMatch(/Paper "P9" does not exist/);
    expect(result.errors.find((e) => e.line === 12)?.message).toMatch(/Session is required/);
    expect(mem.questions.map((q) => q.mistakeType)).toEqual(["UNITS", "ALGEBRA_ERROR"]);
    expect(mem.questions[0].paperId).toBe(mem.papers[0].id);
  });

  it("does not import the same question twice", async () => {
    const csv = [
      header,
      row({ type: "subject", subject: "Physics" }),
      row({ type: "topic", subject: "Physics", topic_number: "1", topic_name: "Units" }),
      question({ topic_number: "1", question_number: "1", created_at: "2026-01-01T00:00:00.000Z" }),
      question({ topic_number: "1", question_number: "1", created_at: "2026-01-01T00:00:00.000Z" }),
    ].join("\n");
    const mem = memoryStore();
    const result = await importRows(parseCsv(csv).rows, mem.store);
    expect(result.created.questions).toBe(1);
    expect(result.duplicates).toBe(1);
  });

  it("rejects a file without the required header", () => {
    expect(parseCsv("foo,bar\n1,2").error).toMatch(/header row/);
  });

  it("round-trips the export format", async () => {
    const createdAt = new Date("2026-11-02T08:30:00.000Z");
    const csv = toCsv({
      subjects: [{ id: "s", name: "Physics", code: "9702", level: "A Level", colour: "#2563eb" }],
      topics: [{ id: "t", subjectId: "s", number: 4, name: "Forces, density and pressure", level: "AS" }],
      papers: [{ id: "p", subjectId: "s", code: "P2", name: "Paper 2" }],
      questions: [
        {
          subjectId: "s",
          topicId: "t",
          paperId: "p",
          session: "June 2023",
          variant: "Variant 1",
          questionNumber: "2(a)",
          subtopic: null,
          marks: 3,
          scoreGained: 1,
          commandWord: "Explain",
          mistakeType: "EXPLANATION_TOO_SHORT",
          notes: 'Said "pressure", needed force/area',
          createdAt,
        },
      ],
    });
    const mem = memoryStore();
    const result = await importRows(parseCsv(csv).rows, mem.store);
    expect(result.errors).toEqual([]);
    expect(result.created).toEqual({ subjects: 1, topics: 1, papers: 1, questions: 1 });
    expect(mem.topics[0].name).toBe("Forces, density and pressure");
    expect(mem.questions[0]).toMatchObject({
      questionNumber: "2(a)",
      notes: 'Said "pressure", needed force/area',
      mistakeType: "EXPLANATION_TOO_SHORT",
      createdAt,
    });
  });
});
