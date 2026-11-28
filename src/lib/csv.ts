import Papa from "papaparse";
import { z } from "zod";
import { MISTAKE_TYPES, type MistakeTypeValue } from "./constants";
import { fieldErrors, paperSchema, questionSchema, subjectSchema, topicSchema } from "./validation";

/**
 * One CSV holds all data. The `type` column says what each row is:
 * subject, topic, paper or question. Rows refer to subjects by name, topics by
 * number and papers by code, so the file is readable and can be edited by hand.
 */
export const CSV_COLUMNS = [
  "type",
  "subject",
  "subject_code",
  "subject_level",
  "subject_colour",
  "topic_number",
  "topic_name",
  "topic_level",
  "paper_code",
  "paper_name",
  "session",
  "variant",
  "question_number",
  "subtopic",
  "marks",
  "score_gained",
  "command_word",
  "mistake_type",
  "notes",
  "created_at",
] as const;

export type CsvColumn = (typeof CSV_COLUMNS)[number];
export type CsvRow = Partial<Record<CsvColumn, string>>;

// ---------- Export ----------

export interface ExportData {
  subjects: { id: string; name: string; code: string | null; level: string | null; colour: string | null }[];
  topics: { id: string; subjectId: string; number: number; name: string; level: string | null }[];
  papers: { id: string; subjectId: string; code: string; name: string }[];
  questions: {
    subjectId: string;
    topicId: string;
    paperId: string | null;
    session: string;
    variant: string;
    questionNumber: string;
    subtopic: string | null;
    marks: number;
    scoreGained: number;
    commandWord: string | null;
    mistakeType: MistakeTypeValue;
    notes: string | null;
    createdAt: Date;
  }[];
}

export function toCsv(data: ExportData): string {
  const subjectName = new Map(data.subjects.map((s) => [s.id, s.name]));
  const topicById = new Map(data.topics.map((t) => [t.id, t]));
  const paperById = new Map(data.papers.map((p) => [p.id, p]));
  const rows: CsvRow[] = [];

  for (const s of data.subjects) {
    rows.push({
      type: "subject",
      subject: s.name,
      subject_code: s.code ?? "",
      subject_level: s.level ?? "",
      subject_colour: s.colour ?? "",
    });
  }
  for (const t of data.topics) {
    rows.push({
      type: "topic",
      subject: subjectName.get(t.subjectId),
      topic_number: String(t.number),
      topic_name: t.name,
      topic_level: t.level ?? "",
    });
  }
  for (const p of data.papers) {
    rows.push({ type: "paper", subject: subjectName.get(p.subjectId), paper_code: p.code, paper_name: p.name });
  }
  for (const q of data.questions) {
    const topic = topicById.get(q.topicId);
    rows.push({
      type: "question",
      subject: subjectName.get(q.subjectId),
      topic_number: topic ? String(topic.number) : "",
      topic_name: topic?.name ?? "",
      paper_code: q.paperId ? (paperById.get(q.paperId)?.code ?? "") : "",
      session: q.session,
      variant: q.variant,
      question_number: q.questionNumber,
      subtopic: q.subtopic ?? "",
      marks: String(q.marks),
      score_gained: String(q.scoreGained),
      command_word: q.commandWord ?? "",
      mistake_type: q.mistakeType,
      notes: q.notes ?? "",
      created_at: q.createdAt.toISOString(),
    });
  }

  return Papa.unparse(
    { fields: [...CSV_COLUMNS], data: rows.map((r) => CSV_COLUMNS.map((c) => r[c] ?? "")) },
    { newline: "\n" },
  );
}

// ---------- Import ----------

export function parseCsv(text: string): { rows: CsvRow[]; error?: string } {
  const result = Papa.parse<Record<string, string>>(text.replace(/^﻿/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  const headers = result.meta.fields ?? [];
  if (!headers.includes("type") || !headers.includes("subject")) {
    return { rows: [], error: 'The CSV must have a header row with at least "type" and "subject" columns' };
  }
  return { rows: result.data as CsvRow[] };
}

/** What the importer needs from the database. Lets tests use an in-memory store. */
export interface ImportStore {
  findSubjectByName(name: string): Promise<{ id: string } | null>;
  upsertSubject(data: z.output<typeof subjectSchema>): Promise<{ id: string }>;
  findTopic(subjectId: string, number: number): Promise<{ id: string; subjectId: string } | null>;
  upsertTopic(data: z.output<typeof topicSchema>): Promise<{ id: string }>;
  findPaper(subjectId: string, code: string): Promise<{ id: string; subjectId: string } | null>;
  upsertPaper(data: z.output<typeof paperSchema>): Promise<{ id: string }>;
  questionExists(data: z.output<typeof questionSchema> & { createdAt: Date }): Promise<boolean>;
  createQuestion(data: z.output<typeof questionSchema> & { createdAt: Date }): Promise<void>;
}

export interface ImportRowError {
  /** Line number in the file (the header is line 1). */
  line: number;
  message: string;
}

export interface ImportResult {
  created: { subjects: number; topics: number; papers: number; questions: number };
  updated: number;
  duplicates: number;
  errors: ImportRowError[];
}

function describe(errors: Record<string, string>): string {
  return Object.entries(errors)
    .map(([field, msg]) => (field === "_" ? msg : `${field}: ${msg}`))
    .join("; ");
}

const createdAtSchema = z
  .string()
  .optional()
  .transform((v, ctx) => {
    if (!v) return new Date();
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) {
      ctx.addIssue({ code: "custom", message: "created_at is not a valid date" });
      return z.NEVER;
    }
    return d;
  });

/**
 * Import rows one by one. A bad row is recorded in `errors` and skipped;
 * it never stops the rest of the import.
 */
export async function importRows(rows: CsvRow[], store: ImportStore): Promise<ImportResult> {
  const result: ImportResult = {
    created: { subjects: 0, topics: 0, papers: 0, questions: 0 },
    updated: 0,
    duplicates: 0,
    errors: [],
  };

  for (let i = 0; i < rows.length; i++) {
    const row = trimRow(rows[i]);
    const line = i + 2;
    const fail = (message: string) => result.errors.push({ line, message });

    try {
      const type = row.type?.toLowerCase();
      if (type === "subject") {
        const parsed = subjectSchema.safeParse({
          name: row.subject,
          code: row.subject_code,
          level: row.subject_level,
          colour: row.subject_colour,
        });
        if (!parsed.success) { fail(describe(fieldErrors(parsed.error))); continue; }
        const existed = await store.findSubjectByName(parsed.data.name);
        await store.upsertSubject(parsed.data);
        if (existed) result.updated++;
        else result.created.subjects++;
        continue;
      }

      if (type !== "topic" && type !== "paper" && type !== "question") {
        fail(`Unknown row type "${row.type ?? ""}" (use subject, topic, paper or question)`);
        continue;
      }

      if (!row.subject) { fail("subject is required"); continue; }
      const subject = await store.findSubjectByName(row.subject);
      if (!subject) { fail(`Unknown subject "${row.subject}". Add a subject row first.`); continue; }

      if (type === "topic") {
        const parsed = topicSchema.safeParse({
          subjectId: subject.id,
          number: row.topic_number,
          name: row.topic_name,
          level: row.topic_level,
        });
        if (!parsed.success) { fail(describe(fieldErrors(parsed.error))); continue; }
        const existed = await store.findTopic(subject.id, parsed.data.number);
        await store.upsertTopic(parsed.data);
        if (existed) result.updated++;
        else result.created.topics++;
        continue;
      }

      if (type === "paper") {
        const parsed = paperSchema.safeParse({ subjectId: subject.id, code: row.paper_code, name: row.paper_name });
        if (!parsed.success) { fail(describe(fieldErrors(parsed.error))); continue; }
        const existed = await store.findPaper(subject.id, parsed.data.code);
        await store.upsertPaper(parsed.data);
        if (existed) result.updated++;
        else result.created.papers++;
        continue;
      }

      // Question row: topic is looked up by number *within this subject*, so a
      // question can never be attached to another subject's topic.
      const topicNumber = Number(row.topic_number);
      if (!row.topic_number || !Number.isInteger(topicNumber)) { fail("topic_number must be a whole number"); continue; }
      const topic = await store.findTopic(subject.id, topicNumber);
      if (!topic) { fail(`Topic ${row.topic_number} does not exist in ${row.subject}`); continue; }

      let paperId: string | null = null;
      if (row.paper_code) {
        const paper = await store.findPaper(subject.id, row.paper_code);
        if (!paper) { fail(`Paper "${row.paper_code}" does not exist in ${row.subject}`); continue; }
        paperId = paper.id;
      }

      const mistake = (row.mistake_type || "NONE").toUpperCase().replace(/[\s-]+/g, "_");
      const parsed = questionSchema.safeParse({
        subjectId: subject.id,
        topicId: topic.id,
        paperId,
        session: row.session,
        variant: row.variant,
        questionNumber: row.question_number,
        subtopic: row.subtopic,
        marks: row.marks === "" ? undefined : row.marks,
        scoreGained: row.score_gained === "" ? undefined : row.score_gained,
        commandWord: row.command_word,
        mistakeType: (MISTAKE_TYPES as readonly string[]).includes(mistake) ? mistake : row.mistake_type,
        notes: row.notes,
      });
      if (!parsed.success) { fail(describe(fieldErrors(parsed.error))); continue; }
      const createdAt = createdAtSchema.safeParse(row.created_at);
      if (!createdAt.success) { fail("created_at is not a valid date"); continue; }

      const data = { ...parsed.data, createdAt: createdAt.data };
      if (await store.questionExists(data)) { result.duplicates++; continue; }
      await store.createQuestion(data);
      result.created.questions++;
    } catch (err) {
      fail(err instanceof Error ? err.message : "Unexpected error");
    }
  }
  return result;
}

function trimRow(row: CsvRow): CsvRow {
  const out: CsvRow = {};
  for (const [k, v] of Object.entries(row)) out[k as CsvColumn] = typeof v === "string" ? v.trim() : v;
  return out;
}
