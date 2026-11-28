import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, login } from "./helpers";

test("redirects to login and rejects a wrong password", async ({ page }) => {
  await page.goto("/questions");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Wrong email or password").first()).toBeVisible();
});

test("main pages load after signing in", async ({ page }) => {
  await login(page);
  await expect(page.getByText("Average score").first()).toBeVisible();

  for (const [path, heading] of [
    ["/questions", "Questions"],
    ["/topics", "Topics"],
    ["/subjects", "Subjects"],
    ["/data", "Data"],
    ["/insights", "Insights"],
    ["/settings", "Settings"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});

test("profile menu opens insights and settings", async ({ page, isMobile }) => {
  await login(page);
  await page.getByRole("button", { name: "Open profile menu" }).filter({ visible: true }).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByText(ADMIN_EMAIL)).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Superadmin" })).toBeVisible();
  await menu.getByRole("menuitem", { name: "Insights" }).click();
  await expect(page.getByRole("heading", { name: "Insights", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Open profile menu" }).filter({ visible: true }).click();
  await page.getByRole("menuitem", { name: "Profile settings" }).click();
  await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue(ADMIN_EMAIL);
  test.info().annotations.push({ type: "viewport", description: isMobile ? "mobile" : "desktop" });
});

test("health and docs are public, the API is not", async ({ request }) => {
  expect((await request.get("/api/health")).status()).toBe(200);
  const subjects = await request.get("/api/subjects", { headers: { cookie: "" } });
  expect(subjects.status()).toBe(401);
  expect(await subjects.json()).toEqual({ error: "Not signed in" });

  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain("/docs/mcp.md");
  const md = await request.get("/docs/logging-questions.md");
  expect(md.headers()["content-type"]).toContain("text/markdown");
  expect(await md.text()).toMatch(/^# Logging questions/);
});

test("docs render without signing in", async ({ page }) => {
  await page.goto("/docs/mcp");
  await expect(page.getByRole("heading", { name: "AI assistants (MCP)" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "log_question" })).toBeVisible();
});
