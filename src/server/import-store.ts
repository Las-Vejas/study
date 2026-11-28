import "server-only";
import type { ImportStore } from "@/lib/csv";
import { db } from "./db";

/** Prisma-backed store for the CSV importer, limited to one user's data. */
export function prismaImportStore(userId: string): ImportStore {
  return {
    findSubjectByName: (name) =>
      db.subject.findUnique({ where: { userId_name: { userId, name } }, select: { id: true } }),
    upsertSubject: (data) =>
      db.subject.upsert({
        where: { userId_name: { userId, name: data.name } },
        create: { ...data, userId },
        update: data,
        select: { id: true },
      }),
    // subjectIds passed in below always come from findSubjectByName, so they are this user's.
    findTopic: (subjectId, number) =>
      db.topic.findUnique({ where: { subjectId_number: { subjectId, number } }, select: { id: true, subjectId: true } }),
    upsertTopic: (data) =>
      db.topic.upsert({
        where: { subjectId_number: { subjectId: data.subjectId, number: data.number } },
        create: data,
        update: { name: data.name, level: data.level },
        select: { id: true },
      }),
    findPaper: (subjectId, code) =>
      db.paper.findUnique({ where: { subjectId_code: { subjectId, code } }, select: { id: true, subjectId: true } }),
    upsertPaper: (data) =>
      db.paper.upsert({
        where: { subjectId_code: { subjectId: data.subjectId, code: data.code } },
        create: data,
        update: { name: data.name },
        select: { id: true },
      }),
    questionExists: async (q) =>
      (await db.questionLog.count({
        where: {
          subjectId: q.subjectId,
          topicId: q.topicId,
          paperId: q.paperId,
          session: q.session,
          variant: q.variant,
          questionNumber: q.questionNumber,
          createdAt: q.createdAt,
        },
      })) > 0,
    createQuestion: async (q) => {
      await db.questionLog.create({ data: q });
    },
  };
}
