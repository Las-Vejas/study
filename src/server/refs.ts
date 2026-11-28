import "server-only";
// Lets assistants refer to things by name: "Physics" or "9702" for a subject,
// 3 or "Dynamics" for a topic, "T-12" for a Claude inbox task. Ids work too.
import { ApiError } from "./api";
import { db } from "./db";

export async function resolveSubject(userId: string, ref: string) {
  const needle = ref.trim().toLowerCase();
  const subjects = await db.subject.findMany({ where: { userId } });
  const match =
    subjects.find((s) => s.id === ref) ??
    subjects.find((s) => s.name.toLowerCase() === needle) ??
    subjects.find((s) => s.code?.toLowerCase() === needle) ??
    (() => {
      const partial = subjects.filter((s) => s.name.toLowerCase().includes(needle));
      return partial.length === 1 ? partial[0] : undefined;
    })();
  if (!match) {
    throw new ApiError(404, `No subject matches "${ref}". Subjects: ${subjects.map((s) => s.name).join(", ") || "none"}`);
  }
  return match;
}

export async function resolveTopic(subjectId: string, ref: string | number) {
  const topics = await db.topic.findMany({ where: { subjectId }, orderBy: { number: "asc" } });
  const asNumber = typeof ref === "number" ? ref : /^\d+$/.test(ref.trim()) ? Number(ref) : null;
  const needle = String(ref).trim().toLowerCase();
  const match =
    (asNumber !== null ? topics.find((t) => t.number === asNumber) : undefined) ??
    topics.find((t) => t.id === ref) ??
    topics.find((t) => t.name.toLowerCase() === needle) ??
    (() => {
      const partial = topics.filter((t) => t.name.toLowerCase().includes(needle));
      return partial.length === 1 ? partial[0] : undefined;
    })();
  if (!match) {
    throw new ApiError(
      404,
      `No topic matches "${ref}" in this subject. Use subject_get to list topics.${topics.length ? "" : " This subject has no topics yet; add one with topic_create."}`,
    );
  }
  return match;
}

export async function resolvePaper(subjectId: string, code: string) {
  const paper = await db.paper.findFirst({ where: { subjectId, code: { equals: code.trim(), mode: "insensitive" } } });
  if (!paper) throw new ApiError(404, `No paper "${code}" in this subject. Use subject_get to list papers.`);
  return paper;
}

/** Topic by id alone (any of the user's subjects). */
async function topicById(userId: string, id: string) {
  return db.topic.findFirst({ where: { id, subject: { userId } }, select: { id: true, subjectId: true } });
}

type Plain = Record<string, unknown>;

/**
 * Replaces subject and topic references in an op's input with ids, in place,
 * including inside arrays of objects (e.g. the blocks of a revision plan).
 * A topic is looked up in the object's own subject, or its parent's.
 */
export async function resolveRefs(userId: string, input: unknown, parentSubjectId?: string): Promise<void> {
  if (Array.isArray(input)) {
    for (const item of input) await resolveRefs(userId, item, parentSubjectId);
    return;
  }
  if (!input || typeof input !== "object") return;
  const obj = input as Plain;
  if (typeof obj.subjectId === "string" && obj.subjectId) {
    obj.subjectId = (await resolveSubject(userId, obj.subjectId)).id;
  }
  const subjectId = (typeof obj.subjectId === "string" && obj.subjectId) || parentSubjectId;
  for (const key of ["topicId"] as const) {
    const v = obj[key];
    if ((typeof v === "string" && v) || typeof v === "number") {
      const direct = typeof v === "string" ? await topicById(userId, v) : null;
      if (direct) {
        if (!subjectId) obj.subjectId = direct.subjectId;
        continue;
      }
      if (!subjectId) throw new ApiError(400, "Validation failed", { topicId: "Give the subject when naming a topic" });
      obj[key] = (await resolveTopic(subjectId, v)).id;
    }
  }
  if (typeof obj.taskId === "string" && obj.taskId) obj.taskId = await resolveTask(userId, obj.taskId);
  if (typeof obj.paperId === "string" && obj.paperId && subjectId) {
    const own = await db.paper.findFirst({ where: { id: obj.paperId, subjectId }, select: { id: true } });
    if (!own) obj.paperId = (await resolvePaper(subjectId, obj.paperId)).id;
  }
  if (Array.isArray(obj.topicIds) && subjectId) {
    const out: string[] = [];
    for (const t of obj.topicIds as (string | number)[]) {
      const direct = typeof t === "string" ? await topicById(userId, t) : null;
      out.push(direct ? direct.id : (await resolveTopic(subjectId, t)).id);
    }
    obj.topicIds = out;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k !== "topicIds" && v && typeof v === "object") await resolveRefs(userId, v, subjectId || undefined);
  }
}

/** "T-12", "t12", "12" or an id → the task's id. */
export async function resolveTask(userId: string, ref: string): Promise<string> {
  const m = /^(?:t-?)?(\d+)$/i.exec(ref.trim());
  const task = await db.aiTask.findFirst({
    where: { userId, ...(m ? { number: Number(m[1]) } : { id: ref }) },
    select: { id: true },
  });
  if (!task) throw new ApiError(404, `No task "${ref}". Use task_list to see waiting tasks.`);
  return task.id;
}
