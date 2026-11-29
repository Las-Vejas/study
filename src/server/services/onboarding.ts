import "server-only";
import { SUBJECT_PRESETS } from "@/lib/subject-presets";
import type { SubjectSetupInput } from "@/lib/validation";
import { ApiError } from "../api";
import { db } from "../db";

/** The subjects offered on /welcome, without their topic lists. */
export function listSubjectPresets() {
  return Promise.resolve(
    SUBJECT_PRESETS.map((p) => ({
      key: p.key,
      name: p.name,
      code: p.code,
      level: p.level,
      colour: p.colour,
      topics: p.topics.length,
      papers: p.papers.length,
    })),
  );
}

/**
 * Creates the picked presets (with their topics and papers) and typed-in
 * subjects, then marks the user as onboarded. Names the user already has are
 * skipped, so running it twice is harmless. Empty input just skips the picker.
 */
export async function setupSubjects(userId: string, input: SubjectSetupInput) {
  const unknown = input.presets.filter((k) => !SUBJECT_PRESETS.some((p) => p.key === k));
  if (unknown.length) throw new ApiError(400, `Unknown preset: ${unknown.join(", ")}`, { presets: "Pick from subject_presets" });

  const picked = SUBJECT_PRESETS.filter((p) => input.presets.includes(p.key));
  return db.$transaction(async (tx) => {
    const existing = await tx.subject.findMany({ where: { userId }, select: { name: true } });
    const taken = new Set(existing.map((s) => s.name.toLowerCase()));
    const claim = (name: string) => {
      const k = name.toLowerCase();
      if (taken.has(k)) return false;
      taken.add(k);
      return true;
    };

    const created: { id: string; name: string }[] = [];
    const skipped: string[] = [];
    for (const p of picked) {
      if (!claim(p.name)) {
        skipped.push(p.name);
        continue;
      }
      created.push(
        await tx.subject.create({
          data: {
            userId,
            name: p.name,
            code: p.code,
            level: p.level,
            colour: p.colour,
            topics: { create: p.topics },
            papers: { create: p.papers },
          },
          select: { id: true, name: true },
        }),
      );
    }
    for (const s of input.subjects) {
      if (!claim(s.name)) {
        skipped.push(s.name);
        continue;
      }
      created.push(await tx.subject.create({ data: { ...s, userId }, select: { id: true, name: true } }));
    }
    await tx.user.update({ where: { id: userId }, data: { onboardedAt: new Date() } });
    return { created, skipped };
  });
}
