import type { MistakeTypeValue } from "./constants";

/** Subjects with their topics and papers, used by forms and switchers. */
export interface CatalogSubject {
  id: string;
  name: string;
  code: string | null;
  level: string | null;
  colour: string | null;
  topics: { id: string; number: number; name: string; level: string | null }[];
  papers: { id: string; code: string; name: string }[];
}

export interface QuestionRow {
  id: string;
  subjectId: string;
  paperId: string | null;
  topicId: string;
  session: string;
  variant: string;
  questionNumber: string;
  subtopic: string | null;
  marks: number;
  scoreGained: number;
  commandWord: string | null;
  mistakeType: MistakeTypeValue;
  notes: string | null;
  sourceUrl: string | null;
  createdAt: string | Date;
  subject: { id: string; name: string; colour: string | null };
  topic: { id: string; number: number; name: string };
  paper: { id: string; code: string; name: string } | null;
}
