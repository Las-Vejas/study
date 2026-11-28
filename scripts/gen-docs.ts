// Regenerates the tool and route tables in docs/mcp.md and docs/api.md from
// the op registry, so the docs always match the code.
// Run: npm run docs:gen   (the parity test fails when a tool is missing)
import { readFileSync, writeFileSync } from "node:fs";
import { ALL_OPS } from "../src/server/ops";
import { PROMPTS } from "../src/server/mcp-prompts";

const GROUPS: [string, string][] = [
  ["subject", "Subjects"],
  ["topic", "Topics"],
  ["paper", "Papers"],
  ["question", "Question log"],
  ["timer", "Timer"],
  ["session", "Study sessions"],
  ["calendar", "Calendar"],
  ["plan", "Revision plans"],
  ["test", "Tests"],
  ["file", "Files"],
  ["task", "Claude inbox"],
  ["marking", "Marking"],
  ["quiz", "Quiz"],
  ["stats", "Stats"],
  ["settings", "Settings"],
  ["data", "Data"],
  ["docs", "Docs"],
  ["admin", "Superadmin"],
];

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n+/g, " ");
const flags = (o: (typeof ALL_OPS)[number]) => [o.readOnly ? "read-only" : null, o.destructive ? "destructive" : null].filter(Boolean).join(", ");

function replaceBetween(file: string, marker: string, content: string) {
  const text = readFileSync(file, "utf8");
  const start = `<!-- ${marker}:start -->`;
  const end = `<!-- ${marker}:end -->`;
  const i = text.indexOf(start);
  const j = text.indexOf(end);
  if (i < 0 || j < 0) throw new Error(`${file} needs ${start} and ${end}`);
  writeFileSync(file, text.slice(0, i + start.length) + "\n" + content + "\n" + text.slice(j));
}

const tools = GROUPS.map(([prefix, title]) => {
  const ops = ALL_OPS.filter((o) => !o.mcp && o.name.split("_")[0] === prefix);
  if (!ops.length) return "";
  return [`### ${title}`, "", "| Tool | Scope | What it does |", "| --- | --- | --- |", ...ops.map((o) => `| \`${o.name}\` | ${o.scope}${flags(o) ? ` (${flags(o)})` : ""} | ${cell(o.description)} |`), ""].join("\n");
}).join("\n");

const prompts = ["| Prompt | What it does |", "| --- | --- |", ...PROMPTS.map((p) => `| \`${p.name}\` | ${cell(p.description)} |`)].join("\n");

replaceBetween("docs/mcp.md", "tools", tools.trim());
replaceBetween("docs/mcp.md", "prompts", prompts);

const routes = GROUPS.map(([prefix, title]) => {
  const ops = ALL_OPS.filter((o) => !("none" in o.http) && o.name.split("_")[0] === prefix);
  if (!ops.length) return "";
  return [
    `### ${title}`,
    "",
    "| Route | Scope | What it does |",
    "| --- | --- | --- |",
    ...ops.map((o) => ("none" in o.http ? "" : `| \`${o.http.method} ${o.http.path}\` | ${o.scope} | ${cell(o.title)}${o.mcp ? "" : ` (MCP \`${o.name}\`)`} |`)),
    "",
  ].join("\n");
}).join("\n");
replaceBetween("docs/api.md", "routes", routes.trim());
console.log(`Documented ${ALL_OPS.length} operations.`);
