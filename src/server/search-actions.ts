"use server";

import { formatDate } from "@/lib/timezone";
import { requireUser } from "./auth";
import { db } from "./db";

export interface SearchHit {
  kind: "page" | "subject" | "topic" | "test" | "quiz" | "file";
  title: string;
  note?: string | null;
  detail?: string;
  href: string;
}

/** Tests, quizzes and files whose name matches. Pages, subjects and topics are already in the browser. */
export async function searchStudy(query: string): Promise<SearchHit[]> {
  const user = await requireUser();
  const text = String(query).trim().slice(0, 100);
  if (!text) return [];
  const contains = { contains: text, mode: "insensitive" as const };
  const [tests, quizzes, files] = await Promise.all([
    db.test.findMany({
      where: { userId: user.id, title: contains },
      select: { id: true, title: true, startsAt: true, subject: { select: { name: true } } },
      orderBy: { startsAt: "desc" },
      take: 6,
    }),
    db.quiz.findMany({
      where: { userId: user.id, title: contains },
      select: { id: true, title: true, subject: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    db.file.findMany({ where: { userId: user.id, status: "READY", name: contains }, select: { id: true, name: true }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  return [
    ...tests.map((t) => ({ kind: "test" as const, title: t.title, note: t.subject.name, detail: formatDate(t.startsAt, user.timeZone), href: `/tests/${t.id}` })),
    ...quizzes.map((q) => ({ kind: "quiz" as const, title: q.title, note: q.subject?.name, detail: "Quiz", href: `/quiz/${q.id}` })),
    ...files.map((f) => ({ kind: "file" as const, title: f.name, detail: "File", href: `/files/${f.id}` })),
  ];
}
