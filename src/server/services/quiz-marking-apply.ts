import "server-only";

/** Copies accepted marks onto quiz answers (added with quizzes). */
export async function applyQuizMarking(items: { quizAnswerId: string | null; score: number; feedback: string }[]) {
  void items;
}
