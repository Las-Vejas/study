import "server-only";
import { Zip, ZipDeflate, ZipPassThrough } from "fflate";
import { toCsv } from "@/lib/csv";
import { db } from "../db";
import { getObject, storageConfig } from "../storage";

/** The question log as CSV in the import format (subjects, topics, papers and questions). */
export async function exportQuestionsCsv(userId: string): Promise<string> {
  const owned = { subject: { userId } };
  const [subjects, topics, papers, questions] = await Promise.all([
    db.subject.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    db.topic.findMany({ where: owned, orderBy: [{ subjectId: "asc" }, { number: "asc" }] }),
    db.paper.findMany({ where: owned, orderBy: [{ subjectId: "asc" }, { code: "asc" }] }),
    db.questionLog.findMany({ where: owned, orderBy: { createdAt: "asc" } }),
  ]);
  return toCsv({ subjects, topics, papers, questions });
}

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (header: string[], rows: unknown[][]) => [header, ...rows].map((r) => r.map(cell).join(",")).join("\n") + "\n";

/**
 * "Full backup": a ZIP with questions.csv (importable), sessions.csv, tests.csv
 * and every uploaded file, streamed as it is built.
 */
export async function buildBackup(userId: string): Promise<ReadableStream<Uint8Array>> {
  const [questionsCsv, sessions, tests, files] = await Promise.all([
    exportQuestionsCsv(userId),
    db.studySession.findMany({ where: { userId }, include: { subject: true, topic: true }, orderBy: { startedAt: "asc" } }),
    db.test.findMany({ where: { userId }, include: { subject: true }, orderBy: { startsAt: "asc" } }),
    db.file.findMany({ where: { userId, status: "READY" }, orderBy: { createdAt: "asc" } }),
  ]);
  const sessionsCsv = csv(
    ["started_at", "ended_at", "subject", "topic", "mode", "focused_minutes", "pomodoros", "note"],
    sessions.map((s) => [s.startedAt, s.endedAt, s.subject.name, s.topic?.name, s.mode, Math.round(s.focusedSeconds / 60), s.pomodoros, s.note]),
  );
  const testsCsv = csv(
    ["date", "subject", "title", "kind", "score", "max_marks", "score_from_questions", "grade", "location", "notes"],
    tests.map((t) => [t.startsAt, t.subject.name, t.title, t.kind, t.score, t.maxMarks, t.scoreFromQuestions, t.grade, t.location, t.notes]),
  );
  const enc = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const zip = new Zip((err, chunk, final) => {
        if (err) return controller.error(err);
        controller.enqueue(chunk);
        if (final) controller.close();
      });
      const addText = (name: string, text: string) => {
        const entry = new ZipDeflate(name, { level: 6 });
        zip.add(entry);
        entry.push(enc.encode(text), true);
      };
      addText("questions.csv", questionsCsv);
      addText("sessions.csv", sessionsCsv);
      addText("tests.csv", testsCsv);
      addText(
        "README.txt",
        "Study Tracker backup.\nquestions.csv can be imported again on the Data page.\nfiles/ holds your uploads, named <role>/<date>-<name>.\n",
      );
      const used = new Set<string>();
      if (storageConfig()) {
        for (const f of files) {
          let name = `files/${f.role.toLowerCase()}/${f.createdAt.toISOString().slice(0, 10)}-${f.name}`;
          for (let i = 2; used.has(name); i++) name = name.replace(/(\.[^.]+)?$/, `-${i}$1`);
          used.add(name);
          // PDFs and photos are already compressed, so they are stored as they are.
          const entry = new ZipPassThrough(name);
          zip.add(entry);
          try {
            const res = await getObject(f.key);
            const reader = res.body!.getReader();
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              entry.push(value);
            }
            entry.push(new Uint8Array(0), true);
          } catch {
            entry.push(enc.encode(""), true);
          }
        }
      }
      zip.end();
    },
  });
}

/** Imports question-log CSV text (same format as the export). Bad rows are skipped and reported. */
export async function importQuestionsCsv(user: { id: string; email: string }, text: string) {
  const { importRows, parseCsv } = await import("@/lib/csv");
  const { prismaImportStore } = await import("../import-store");
  const { audit } = await import("../audit");
  const { ApiError } = await import("../api");
  const { rows, error } = parseCsv(text);
  if (error) throw new ApiError(400, error, { file: error });
  const result = await importRows(rows, prismaImportStore(user.id));
  await audit("data.import", { userId: user.id, email: user.email, detail: `${rows.length} rows, ${result.errors.length} errors` });
  return { rows: rows.length, ...result };
}
