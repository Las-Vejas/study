export const MISTAKE_TYPES = [
  "NONE",
  "KNOWLEDGE_GAP",
  "ALGEBRA_ERROR",
  "MISREAD_QUESTION",
  "UNITS",
  "CALCULATOR_ERROR",
  "EXPLANATION_TOO_SHORT",
  "OTHER",
] as const;

export type MistakeTypeValue = (typeof MISTAKE_TYPES)[number];

export const MISTAKE_LABELS: Record<MistakeTypeValue, string> = {
  NONE: "None",
  KNOWLEDGE_GAP: "Knowledge gap",
  ALGEBRA_ERROR: "Algebra error",
  MISREAD_QUESTION: "Misread question",
  UNITS: "Units",
  CALCULATOR_ERROR: "Calculator error",
  EXPLANATION_TOO_SHORT: "Explanation too short",
  OTHER: "Other",
};

export const COMMAND_WORDS = [
  "Calculate",
  "Define",
  "Describe",
  "Determine",
  "Explain",
  "Show that",
  "State",
  "Suggest",
  "Sketch",
  "Compare",
  "Deduce",
  "Outline",
];

export const SESSION_COOKIE = "study_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

/** Minimum logged questions before a topic can be called one of the "weakest". */
export const WEAK_TOPIC_MIN_QUESTIONS = 3;
export const WEAK_TOPIC_COUNT = 5;

/** Where a logged question came from. Stats can be filtered by it. */
export const QUESTION_SOURCES = ["PAST_PAPER", "TEST", "QUIZ"] as const;
export type QuestionSourceValue = (typeof QUESTION_SOURCES)[number];
export const QUESTION_SOURCE_LABELS: Record<QuestionSourceValue, string> = {
  PAST_PAPER: "Past paper",
  TEST: "Test",
  QUIZ: "Quiz",
};
