import "server-only";

/** The long answers of a quiz attempt that Claude should mark (added with quizzes). */
export async function quizAnswersToMark(attemptId: string) {
  void attemptId;
  return [] as { quizAnswerId: string; question: string; marks: number; markScheme: string | null; answerText: string | null; fileId: string | null }[];
}
