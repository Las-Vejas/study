import { bracketTopics } from "./bracket-topics";
import { SEED_SUBJECTS, type SeedSubject } from "./seed-data";

/** A subject a new user can tick on /welcome instead of typing it in. */
export interface SubjectPreset extends SeedSubject {
  /** Stable key used by the API, e.g. "physics-9702". */
  key: string;
}

const physics = SEED_SUBJECTS.find((s) => s.code === "9702")!;

const plain = (name: string, code: string, colour: string): SeedSubject => ({
  name,
  code,
  level: "A Level",
  colour,
  topics: bracketTopics(code),
  papers: [],
});

// Cambridge International AS & A Level syllabuses. Physics comes with its
// topics and papers, the others with Bracket's topics where it has the syllabus.
const subjects: SeedSubject[] = [
  plain("Accounting", "9706", "#0f766e"),
  plain("Biology", "9700", "#d97706"),
  plain("Business", "9609", "#9333ea"),
  plain("Chemistry", "9701", "#dc2626"),
  plain("Computer Science", "9618", "#059669"),
  plain("Economics", "9708", "#ca8a04"),
  plain("English Language", "9093", "#db2777"),
  plain("English Literature", "9695", "#be185d"),
  plain("Further Mathematics", "9231", "#4338ca"),
  plain("Geography", "9696", "#65a30d"),
  plain("History", "9489", "#b45309"),
  plain("Mathematics", "9709", "#7c3aed"),
  physics,
  plain("Psychology", "9990", "#0891b2"),
  plain("Sociology", "9699", "#ea580c"),
];

export const SUBJECT_PRESETS: SubjectPreset[] = subjects.map((s) => ({
  ...s,
  key: `${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${s.code}`,
}));

/** Colours handed to subjects the user types in, in order. */
export const CUSTOM_SUBJECT_COLOURS = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0891b2", "#db2777", "#65a30d"];
