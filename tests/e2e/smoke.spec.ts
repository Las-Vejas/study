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
  await expect(page.getByText("Study streak").first()).toBeVisible();

  for (const [path, heading] of [
    ["/timer", "Timer"],
    ["/calendar", "Calendar"],
    ["/tests", "Tests"],
    ["/quiz", "Quiz"],
    ["/quiz/bank", "Question bank"],
    ["/progress", "Progress"],
    ["/progress?view=tests", "Progress"],
    ["/progress?view=time", "Progress"],
    ["/files", "Files"],
    ["/inbox", "Claude inbox"],
    ["/inbox/new", "New task for Claude"],
    ["/questions", "Questions"],
    ["/topics", "Topics"],
    ["/subjects", "Subjects"],
    ["/data", "Data"],
    ["/insights", "Progress"],
    ["/settings", "Settings"],
    ["/settings?tab=study", "Settings"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});

test("profile menu opens progress insights and settings", async ({ page, isMobile }) => {
  await login(page);
  await page.getByRole("button", { name: "Open profile menu" }).filter({ visible: true }).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByText(ADMIN_EMAIL)).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Superadmin" })).toBeVisible();
  await menu.getByRole("menuitem", { name: "Insights" }).click();
  await expect(page.getByRole("heading", { name: "Progress", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Insights" })).toBeVisible();

  await page.getByRole("button", { name: "Open profile menu" }).filter({ visible: true }).click();
  await page.getByRole("menuitem", { name: "Settings", exact: true }).click();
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
  expect(await md.text()).toMatch(/^# Question log/);

  const openapi = await request.get("/api/openapi.json");
  expect(openapi.status()).toBe(200);
  const doc = await openapi.json();
  expect(doc.paths["/api/timer"].post.operationId).toBe("timer_start");
  expect(doc.paths["/api/files/uploads"].post["x-scope"]).toBe("files");

  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.status()).toBe(200);
  expect((await manifest.json()).display).toBe("standalone");
});

test("docs render without signing in", async ({ page }) => {
  await page.goto("/docs/mcp");
  await expect(page.getByRole("heading", { name: "AI assistants (MCP)" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "question_create" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "file_get_pages" })).toBeVisible();
});

test("phone navigation: bottom bar and More sheet", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await login(page);
  const nav = page.getByRole("navigation", { name: "Main" }).filter({ visible: true });
  for (const label of ["Today", "Timer", "Calendar", "Quiz"]) await expect(nav.getByRole("link", { name: label })).toBeVisible();
  await nav.getByRole("button", { name: "More" }).click();
  const more = page.getByRole("navigation", { name: "More" });
  for (const label of ["Tests", "Progress", "Files", "Claude inbox", "Question log", "Subjects & topics", "Data"]) await expect(more.getByRole("link", { name: label })).toBeVisible();
  await more.getByRole("link", { name: "Tests" }).click();
  await expect(page.getByRole("heading", { name: "Tests", exact: true })).toBeVisible();
});
