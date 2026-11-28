import type { PrismaClient } from "@prisma/client";
import { SEED_SUBJECTS } from "./seed-data";

/** Gives a user the starting subjects (Physics with topics and papers, CS, Biology). */
export async function createStarterSubjects(db: Pick<PrismaClient, "subject">, userId: string) {
  for (const s of SEED_SUBJECTS) {
    await db.subject.create({
      data: {
        userId,
        name: s.name,
        code: s.code,
        level: s.level,
        colour: s.colour,
        topics: { create: s.topics },
        papers: { create: s.papers },
      },
    });
  }
}
