import { expect, test } from "@playwright/test";
import { createToken, login, mcpCall } from "./helpers";

test("a personal access token works with the MCP server until revoked", async ({ page }) => {
  await login(page);
  await page.goto("/settings?tab=connections");
  await expect(page.getByLabel("MCP server URL", { exact: true })).toHaveValue(/\/api\/mcp$/);

  await page.getByRole("button", { name: "New token" }).click();
  const name = `E2E token ${Date.now()}`;
  await page.getByRole("dialog").getByLabel("Name").fill(name);
  await page.getByRole("button", { name: "Create token" }).click();
  const token = await page.getByLabel("new token", { exact: true }).inputValue();
  expect(token).toMatch(/^stp_/);
  await page.getByRole("button", { name: "Done" }).click();

  const init = await mcpCall(page.request, token, "initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "e2e", version: "1" },
  });
  expect(init.status).toBe(200);
  expect(init.body.result.serverInfo.name).toBe("study-tracker");

  const tools = await mcpCall(page.request, token, "tools/list");
  const names = tools.body.result.tools.map((t: { name: string }) => t.name);
  expect(names).toEqual(expect.arrayContaining(["question_create", "stats_questions", "stats_insights", "docs_read", "timer_start", "task_read", "file_get_pages", "marking_submit", "quiz_create", "plan_propose"]));
  // A normal token never sees superadmin tools, even for a superadmin without the admin scope.
  expect(names.some((n: string) => n.startsWith("admin_"))).toBe(false);
  const tool = tools.body.result.tools.find((t: { name: string }) => t.name === "question_delete");
  expect(tool.annotations.destructiveHint).toBe(true);

  const prompts = await mcpCall(page.request, token, "prompts/list");
  expect(prompts.body.result.prompts.map((p: { name: string }) => p.name)).toEqual(expect.arrayContaining(["process_task", "mark_latest_upload", "plan_next_test", "quiz_weakest_topic"]));

  // Rules still apply through MCP.
  const bad = await mcpCall(page.request, token, "tools/call", {
    name: "question_create",
    arguments: { subjectId: "Physics", topicId: "1", session: "June 2023", questionNumber: "1", marks: 2, scoreGained: 5 },
  });
  expect(bad.body.result.isError).toBe(true);
  expect(bad.body.result.content[0].text).toContain("Score cannot be higher than marks");

  // Revoke in the UI; the token stops working.
  await page.reload();
  await page.getByText(name).locator("xpath=ancestor::li").getByRole("button", { name: "Revoke" }).click();
  await page.getByRole("button", { name: "Revoke token" }).click();
  await expect(page.getByText("Token revoked")).toBeVisible();
  expect((await mcpCall(page.request, token, "tools/list")).status).toBe(401);
});

test("token scopes limit the tools and the API", async ({ page }) => {
  await login(page);
  const { token, id } = await createToken(page.request, ["read"]);
  const names = (await mcpCall(page.request, token, "tools/list")).body.result.tools.map((t: { name: string }) => t.name);
  expect(names).toContain("subject_list");
  expect(names).not.toContain("question_create");
  expect(names).not.toContain("file_get_pages");

  const headers = { authorization: `Bearer ${token}` };
  expect((await page.request.get("/api/subjects", { headers })).status()).toBe(200);
  const write = await page.request.post("/api/timer", { headers, data: { subjectId: "Physics" } });
  expect(write.status()).toBe(403);
  expect((await write.json()).error).toContain('"write" scope');

  const admin = await createToken(page.request, ["read", "admin"]);
  const adminNames = (await mcpCall(page.request, admin.token, "tools/list")).body.result.tools.map((t: { name: string }) => t.name);
  expect(adminNames).toEqual(expect.arrayContaining(["admin_user_list", "admin_storage"]));
  expect((await page.request.get("/api/admin/users", { headers: { authorization: `Bearer ${admin.token}` } })).status()).toBe(200);

  await page.request.delete(`/api/me/tokens/${id}`);
  await page.request.delete(`/api/me/tokens/${admin.id}`);
});
