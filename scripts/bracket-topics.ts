// Copies Bracket's topic lists into src/lib/bracket-topics.json. Run it after they
// change there: npm run topics:bracket -- ../ppqs/syllabus
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

interface Topic {
  name: string;
  level: string;
  /** The last year it was examined. */
  until?: number;
}

const dir = process.argv[2];
if (!dir) throw new Error("Give the path of Bracket's syllabus folder");
const lines = readdirSync(dir)
  .filter((f) => /^\d{4}\.json$/.test(f))
  .sort()
  .map((f) => {
    const { syllabus, topics } = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as { syllabus: string; topics: Topic[] };
    const current = topics.filter((t) => !t.until).map((t) => `    ${JSON.stringify([t.name, t.level === "All" ? null : t.level])}`);
    return `  "${syllabus}": [\n${current.join(",\n")}\n  ]`;
  });
writeFileSync(path.join(__dirname, "../src/lib/bracket-topics.json"), `{\n${lines.join(",\n")}\n}\n`);
console.log(`${lines.length} syllabuses`);
