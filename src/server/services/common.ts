import "server-only";
import { ApiError } from "../api";
import { db } from "../db";

/**
 * Checks that the subject belongs to the user and that the topic (if any)
 * belongs to that subject. Throws a 400 with field errors otherwise.
 */
export async function assertSubjectTopic(userId: string, subjectId: string, topicId?: string | null) {
  const subject = await db.subject.findFirst({ where: { id: subjectId, userId }, select: { id: true } });
  if (!subject) throw new ApiError(400, "Validation failed", { subjectId: "Subject not found" });
  if (topicId) {
    const topic = await db.topic.findFirst({ where: { id: topicId, subjectId }, select: { id: true } });
    if (!topic) throw new ApiError(400, "Validation failed", { topicId: "Topic does not belong to this subject" });
  }
}

export async function assertStudyBlock(userId: string, studyBlockId?: string | null) {
  if (!studyBlockId) return;
  const block = await db.studyBlock.findFirst({ where: { id: studyBlockId, userId }, select: { id: true } });
  if (!block) throw new ApiError(400, "Validation failed", { studyBlockId: "Study block not found" });
}

/** True when the error is a unique violation, used for idempotent creates. */
export function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";
}
