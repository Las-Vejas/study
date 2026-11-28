import "server-only";
import { db } from "../db";

/** Copies accepted marks onto quiz answers and finishes attempts that have nothing left to mark. */
export async function applyQuizMarking(items: { quizAnswerId: string | null; score: number; feedback: string; questionLogId?: string | null }[]) {
  const attempts = new Set<string>();
  for (const item of items) {
    if (!item.quizAnswerId) continue;
    const ans = await db.quizAnswer.findUnique({ where: { id: item.quizAnswerId }, include: { question: { select: { marks: true } } } });
    if (!ans) continue;
    await db.quizAnswer.update({
      where: { id: ans.id },
      data: { score: Math.min(item.score, ans.question.marks), correct: item.score >= ans.question.marks, feedback: item.feedback, markedBy: "CLAUDE", questionLogId: item.questionLogId ?? null },
    });
    attempts.add(ans.attemptId);
  }
  for (const id of attempts) {
    const answers = await db.quizAnswer.findMany({ where: { attemptId: id } });
    const unmarked = answers.some((a) => a.score === null);
    await db.quizAttempt.update({
      where: { id },
      data: { score: answers.reduce((s, a) => s + (a.score ?? 0), 0), ...(unmarked ? {} : { status: "MARKED" }) },
    });
  }
}
