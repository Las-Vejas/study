// Bracket's topics for each syllabus. The names are the ones its scores arrive
// with, so a question copied from Bracket finds its topic.
import { z } from "zod";
import { findTopic } from "./bracket";
import bundled from "./bracket-topics.json";

/** Syllabus code → [name, level] of each current topic, in order. */
export type TopicLists = Record<string, [string, string | null][]>;

/** The copy that comes with the app, for users without a Bracket account. */
const BUNDLED = bundled as unknown as TopicLists;

/** Bracket's /api/v1/topics. Unknown keys are ignored, so Bracket can add to it. */
export const bracketTopicsSchema = z.object({
  subjects: z
    .array(
      z.object({
        syllabus: z.string(),
        topics: z.array(z.object({ name: z.string().trim().min(1).max(200), level: z.string().max(50), until: z.number().nullable() })),
      }),
    )
    .min(1),
});

/** Leaves out topics that are no longer examined. */
export function topicListsFrom({ subjects }: z.output<typeof bracketTopicsSchema>): TopicLists {
  return Object.fromEntries(
    subjects.map((s) => [s.syllabus, s.topics.filter((t) => t.until === null).map((t): [string, string | null] => [t.name, t.level === "All" ? null : t.level])]),
  );
}

/** Every current topic of a syllabus, in order. Empty when Bracket does not have the syllabus. */
export function bracketTopics(code: string | null | undefined, lists: TopicLists = BUNDLED): { number: number; name: string; level: string | null }[] {
  const list = lists[code?.trim() ?? ""] ?? [];
  return list.map(([name, level], i) => ({ number: i + 1, name, level }));
}

/** The ones a subject does not have yet, also under the other names the sync knows ("Capacitance" for "Capacitors"). */
export function missingTopics(code: string | null | undefined, topics: { id: string; name: string }[], lists?: TopicLists) {
  return bracketTopics(code, lists).filter((t) => "create" in findTopic(`${code!.trim()}|${t.name}`, topics, {}));
}
