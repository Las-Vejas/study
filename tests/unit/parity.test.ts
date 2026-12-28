// Every service function must be reachable over the REST API and MCP (through
// an op), unless it is on the allowlist below with a reason.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_OPS } from "@/server/ops";

const root = path.resolve(__dirname, "../..");

/** Exported functions that are deliberately not ops. */
const ALLOWLIST: Record<string, string> = {
  // data.ts
  "data.assertQuestionRelations": "Validation helper used by createQuestion/updateQuestion.",
  "data.findQuestionPage": "One page of the question log for the web UI; question_list returns the same questions.",
  "data.topicScores": "Summary figures of the topic page; topic_get returns the same average and most common mistake.",
  // services/bracket.ts
  "bracket.savedTopicLists": "Read by the topic page and topic_add_bracket, which adds from these lists.",
  // services/recall.ts
  "recall.isRecallStale": "Tells the web UI whether to run data_recall_sync after showing a page.",
  // services/common.ts
  "common.assertSubjectTopic": "Validation helper.",
  "common.assertStudyBlock": "Validation helper.",
  "common.isUniqueViolation": "Error helper.",
  // settings.ts
  "settings.timerConfigFrom": "Pure helper turning settings into a timer config.",
  // shell.ts / timer-page.ts
  "shell.shellFeatures": "Navigation badge counts for the web UI; the same counts are task_counts.",
  "timer-page.todayBlockOptions": "Dropdown options for the timer page; calendar_list returns the same blocks.",
  // calendar.ts
  "calendar.calendarFeed": "Public iCal feed at /api/calendar/feed/<token>.ics, authenticated by the URL token, not by a user session or token.",
  // block-time.ts
  "block-time.logDoneBlocks": "Runs inside calendar_block_update when a block is marked done.",
  "block-time.unlogDoneBlocks": "Runs inside calendar_block_update when that status is changed.",
  "block-time.replaceDoneTime": "Runs inside timer_stop and session_create for a block already marked done.",
  // tasks.ts
  "tasks.taskLabel": "Formats T-<number>.",
  // marking.ts
  "marking.draftItemSubject": "Looks up the subject for topic-name resolution in marking_update_item.",
  // quiz marking helpers
  "quiz-marking.quizAnswersToMark": "Part of task_read for MARK_QUIZ tasks.",
  "quiz-marking.quizAnswerRefs": "Fills subject/topic in marking_submit for quiz answers.",
  "quiz-marking-apply.applyQuizMarking": "Runs inside marking_accept for quiz answers.",
  // files.ts
  "files.DEFAULT_MAX_FILE_BYTES": "Constant.",
  "files.DEFAULT_QUOTA_BYTES": "Constant.",
};

async function serviceModules() {
  const mods: Record<string, Record<string, unknown>> = { data: await import("@/server/data") };
  for (const f of readdirSync(path.join(root, "src/server/services"))) {
    if (!f.endsWith(".ts")) continue;
    const name = f.replace(/\.ts$/, "");
    mods[name] = await import(`@/server/services/${name}`);
  }
  return mods;
}

describe("API/MCP parity", () => {
  it("exposes every service function as an op, or lists it with a reason", async () => {
    const used = new Set(ALL_OPS.flatMap((op) => op.uses));
    const missing: string[] = [];
    for (const [mod, exports] of Object.entries(await serviceModules())) {
      for (const [name, value] of Object.entries(exports)) {
        if (typeof value !== "function") continue;
        const key = `${mod}.${name}`;
        if (used.has(value) || ALLOWLIST[key]) continue;
        missing.push(key);
      }
    }
    expect(missing, `Service functions with no API route or MCP tool: ${missing.join(", ")}`).toEqual([]);
  });

  it("gives every op an HTTP route and an MCP tool, or a reason why not", () => {
    for (const op of ALL_OPS) {
      if ("none" in op.http) expect(op.http.none.length, `${op.name} needs a reason for no HTTP route`).toBeGreaterThan(10);
      if (op.mcp) expect(op.mcp.none.length, `${op.name} needs a reason for no MCP tool`).toBeGreaterThan(10);
      expect("none" in op.http && op.mcp, `${op.name} is reachable nowhere`).toBeFalsy();
      expect(op.uses.length, `${op.name} lists no service function`).toBeGreaterThan(0);
    }
  });

  it("has unique tool names and routes", () => {
    const names = ALL_OPS.map((o) => o.name);
    expect(new Set(names).size).toBe(names.length);
    const routes = ALL_OPS.flatMap((o) => ("none" in o.http ? [] : [`${o.http.method} ${o.http.path}`]));
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("uses the agreed tool groups and marks deletes as destructive", () => {
    const groups = ["timer", "session", "calendar", "plan", "test", "file", "task", "marking", "quiz", "question", "subject", "topic", "paper", "stats", "settings", "admin", "data", "docs"];
    for (const op of ALL_OPS) {
      expect(groups, op.name).toContain(op.name.split("_")[0]);
      if (op.name.endsWith("_delete")) expect(op.destructive, `${op.name} should be destructive`).toBe(true);
      if (op.name.startsWith("admin_")) expect(op.scope, op.name).toBe("admin");
      if (op.readOnly) expect(["read", "files", "admin"], op.name).toContain(op.scope);
    }
  });

  it("documents every MCP tool in docs/mcp.md", () => {
    const doc = readFileSync(path.join(root, "docs/mcp.md"), "utf8");
    const undocumented = ALL_OPS.filter((o) => !o.mcp && !doc.includes(`\`${o.name}\``)).map((o) => o.name);
    expect(undocumented).toEqual([]);
  });
});
