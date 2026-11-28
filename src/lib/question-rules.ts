/**
 * Rule: a question's topic (and paper, if set) must belong to the question's subject.
 * Pure function so it can be shared by the API, CSV import and tests.
 * Returns field errors, or null when everything is consistent.
 */
export function checkQuestionRelations(
  subjectId: string,
  refs: {
    subject: { id: string } | null;
    topic: { id: string; subjectId: string } | null;
    paper?: { id: string; subjectId: string } | null;
    paperId?: string | null;
  },
): Record<string, string> | null {
  const errors: Record<string, string> = {};
  if (!refs.subject) errors.subjectId = "Subject not found";
  if (!refs.topic) errors.topicId = "Topic not found";
  else if (refs.topic.subjectId !== subjectId) {
    errors.topicId = "Topic does not belong to the selected subject";
  }
  if (refs.paperId) {
    if (!refs.paper) errors.paperId = "Paper not found";
    else if (refs.paper.subjectId !== subjectId) {
      errors.paperId = "Paper does not belong to the selected subject";
    }
  }
  return Object.keys(errors).length ? errors : null;
}
