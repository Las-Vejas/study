// Bracket's topics for each syllabus. The names are the ones its scores arrive
// with, so a question copied from Bracket finds its topic.
import { findTopic } from "./bracket";
import lists from "./bracket-topics.json";

/** Every current topic of a syllabus, in order. Empty when Bracket does not have the syllabus. */
export function bracketTopics(code: string | null | undefined): { number: number; name: string; level: string | null }[] {
  const list = (lists as unknown as Record<string, [string, string | null][]>)[code?.trim() ?? ""] ?? [];
  return list.map(([name, level], i) => ({ number: i + 1, name, level }));
}

/** The ones a subject does not have yet, also under the other names the sync knows ("Capacitance" for "Capacitors"). */
export function missingTopics(code: string | null | undefined, topics: { id: string; name: string }[]) {
  return bracketTopics(code).filter((t) => "create" in findTopic(`${code!.trim()}|${t.name}`, topics, {}));
}
