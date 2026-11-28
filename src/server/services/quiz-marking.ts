import "server-only";
import { db } from "../db";

/** The long answers of a quiz attempt that Claude should mark, with each question's mark scheme. */
export async function quizAnswersToMark(attemptId: string) {
  const answers = await db.quizAnswer.findMany({
    where: { attemptId, question: { type: "LONG" } },
    include: { question: { include: { subject: { select: { name: true } }, topic: { select: { number: true, name: true } } } } },
  });
  return answers.map((a) => ({
    quizAnswerId: a.id,
    subject: a.question.subject.name,
    topic: `${a.question.topic.number}. ${a.question.topic.name}`,
    question: a.question.prompt,
    marks: a.question.marks,
    markScheme: a.question.markScheme,
    modelAnswer: a.question.modelAnswer,
    answerText: a.text,
    fileId: a.fileId,
    alreadyMarked: a.score !== null,
  }));
}

/** The subject and topic of a quiz answer's question, used to fill in Claude's marking items. */
export async function quizAnswerRefs(quizAnswerId: string) {
  const a = await db.quizAnswer.findUnique({ where: { id: quizAnswerId }, include: { question: { select: { subjectId: true, topicId: true } } } });
  return a ? { attemptId: a.attemptId, subjectId: a.question.subjectId, topicId: a.question.topicId } : null;
}
