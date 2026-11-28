import { expect, test } from "@playwright/test";
import { login, mcpCall } from "./helpers";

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
  expect(names).toEqual(expect.arrayContaining(["log_question", "get_stats", "get_insights", "read_docs"]));

  // Rules still apply through MCP.
  const bad = await mcpCall(page.request, token, "tools/call", {
    name: "log_question",
    arguments: { subject: "Physics", topic: 1, session: "June 2023", question_number: "1", marks: 2, score: 5 },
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
