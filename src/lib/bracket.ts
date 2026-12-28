// Turning what Bracket (past papers, bracketpapers.study) says about a scored
// question into an entry of the question log. Pure functions; the syncing is in
// src/server/services/bracket.ts.
import { z } from "zod";
import type { MistakeTypeValue } from "./constants";

export const BRACKET_KEY = /^bracket_[A-Za-z0-9_-]{20,100}$/;
export const bracketConnectSchema = z.object({
  key: z.string().trim().regex(BRACKET_KEY, "That is not a Bracket API key. It starts with bracket_"),
});

export const bracketMeSchema = z.object({ username: z.string() });
/** One page of Bracket's /api/v1/answers. Unknown keys are ignored, so Bracket can add to it. */
export const bracketPageSchema = z.object({
  count: z.number().int().min(0),
  answers: z.array(
    z.object({
      result: z.number().int(),
      question: z.number().int(),
      syllabus: z.string(),
      code: z.string(),
      number: z.union([z.number(), z.string()]).transform(String),
      topic: z.string().nullable(),
      score: z.number().int().min(0),
      out_of: z.number().int().min(0),
      mistakes: z.array(z.string()),
      note: z.string(),
      paper_started: z.string(),
      url: z.string().nullable(),
    }),
  ),
});
export type BracketAnswer = z.output<typeof bracketPageSchema>["answers"][number];

const MISTAKES: Record<string, MistakeTypeValue> = {
  method: "OTHER",
  algebra: "ALGEBRA_ERROR",
  calculation: "CALCULATOR_ERROR",
  misread: "MISREAD_QUESTION",
  knowledge: "KNOWLEDGE_GAP",
  units: "UNITS",
  incomplete: "EXPLANATION_TOO_SHORT",
};

/** The log has one mistake per question, so the most common one counts (the first of equals). */
export function mistakeFrom(types: string[]): MistakeTypeValue {
  const counts = new Map<MistakeTypeValue, number>();
  for (const t of types) {
    const m = MISTAKES[t] ?? "OTHER";
    counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  let best: MistakeTypeValue = "NONE";
  for (const [m, n] of counts) if (n > (counts.get(best) ?? 0)) best = m;
  return best;
}

const SESSIONS: Record<string, string> = { "M/J": "June", "O/N": "November", "F/M": "March" };

/** "9702/42/M/J/23" → paper 4, "Variant 2", "June 2023". Null when it is not a paper code. */
export function readPaperCode(code: string) {
  const m = /^\d{4}\/(\d)(\d)\/([A-Z]\/[A-Z])\/(\d\d)$/.exec(code);
  if (!m) return null;
  return { paper: `P${m[1]}`, paperName: `Paper ${m[1]}`, variant: `Variant ${m[2]}`, session: `${SESSIONS[m[3]] ?? m[3]} 20${m[4]}` };
}

export const PREFIX = "bracket-";
export const clientIdOf = (a: Pick<BracketAnswer, "result" | "question">) => `${PREFIX}${a.result}-${a.question}`;

/** The log fields that Bracket decides. */
export function entryFrom(a: BracketAnswer) {
  const code = readPaperCode(a.code);
  return {
    session: code?.session ?? a.code.slice(0, 50),
    variant: code?.variant ?? "",
    questionNumber: a.number.slice(0, 20),
    marks: a.out_of,
    scoreGained: Math.min(a.score, a.out_of),
    mistakeType: a.score < a.out_of ? mistakeFrom(a.mistakes) : ("NONE" as const),
    notes: a.note.trim().slice(0, 2000) || null,
    // Shown as a link, so nothing but a web address.
    sourceUrl: a.url && /^https?:\/\//.test(a.url) ? a.url.slice(0, 300) : null,
  };
}

interface Logged {
  marks: number;
  scoreGained: number;
  mistakeType: MistakeTypeValue;
  notes: string | null;
  sourceUrl: string | null;
}

/**
 * What to change in an entry that was copied before, or null. Scores follow
 * Bracket. A mistake type or note is only filled in while there is none here, so
 * what the user wrote in this app stays.
 */
export function changesTo(old: Logged, now: Logged): Partial<Logged> | null {
  const change: Partial<Logged> = {};
  if (old.marks !== now.marks || old.scoreGained !== now.scoreGained) {
    change.marks = now.marks;
    change.scoreGained = now.scoreGained;
  }
  const full = now.scoreGained === now.marks;
  if (full ? old.mistakeType !== "NONE" && change.marks !== undefined : old.mistakeType === "NONE" && now.mistakeType !== "NONE") {
    change.mistakeType = now.mistakeType;
  }
  if (!old.notes && now.notes) change.notes = now.notes;
  if (old.sourceUrl !== now.sourceUrl) change.sourceUrl = now.sourceUrl;
  return Object.keys(change).length ? change : null;
}

/** Bracket's Physics topics whose name differs from the topics Physics starts with here. */
const SAME_TOPIC: Record<string, string> = {
  "9702|Units and uncertainty": "Physical quantities and units",
  "9702|Dynamics and momentum": "Dynamics",
  "9702|Forces and pressure": "Forces, density and pressure",
  "9702|Stretching materials": "Deformation of solids",
  "9702|Interference and diffraction": "Superposition",
  "9702|Current and resistance": "Electricity",
  "9702|Circular motion": "Motion in a circle",
  "9702|Temperature and heating": "Temperature",
  "9702|Internal energy": "Thermodynamics",
  "9702|Capacitors": "Capacitance",
  "9702|Magnetic fields and induction": "Magnetic fields",
  "9702|Alternating current": "Alternating currents",
  "9702|Medical imaging": "Medical physics",
  "9702|Stars and the universe": "Astronomy and cosmology",
};
const NO_TOPIC = "No topic";
const plain = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");

export const topicKey = (a: Pick<BracketAnswer, "syllabus" | "topic">) => `${a.syllabus}|${a.topic ?? NO_TOPIC}`;

/** The user's own topic for a Bracket topic, or the name to make one with. */
export function findTopic(key: string, topics: { id: string; name: string }[], known: Record<string, string>): { id: string } | { create: string } {
  if (topics.some((t) => t.id === known[key])) return { id: known[key] };
  const name = key.slice(key.indexOf("|") + 1);
  // Bracket writes "P1: Series" where someone may just have "Series".
  for (const wanted of [name, SAME_TOPIC[key], name.replace(/^[A-Z]\d: /, "")]) {
    const found = wanted && topics.find((t) => plain(t.name) === plain(wanted));
    if (found) return { id: found.id };
  }
  return { create: name.slice(0, 200) };
}
