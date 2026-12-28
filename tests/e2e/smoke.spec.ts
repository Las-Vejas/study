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
    ["/timer", /^\d+:\d\d$/],
    ["/calendar?view=month", /^From \d+ \w+$/],
    ["/calendar?view=month&date=2020-05-01", "May 2020"],
    ["/tests", "Tests"],
    ["/quiz", "Quiz"],
    ["/quiz/bank", "Question bank"],
    ["/progress", "Progress"],
    ["/progress?view=tests", "Progress"],
    ["/progress?view=time", "Progress"],
    ["/files", "Files"],
    ["/inbox", "Claude inbox"],
    ["/inbox/new", "New task for Claude"],
    ["/questions", "Question log"],
    ["/subjects", "Subjects"],
    ["/data", "Data"],
    ["/insights", "Progress"],
    ["/settings", "Profile"],
    ["/settings?tab=study", "Timer and goals"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading, exact: true, level: 1 })).toBeVisible();
  }
});

test("settings lists every section", async ({ page, isMobile }) => {
  await login(page);
  await page.goto("/settings");
  await expect(page.getByLabel("Email")).toHaveValue(ADMIN_EMAIL);
  const menu = page.getByRole("navigation", { name: "Settings" });
  for (const label of ["Profile", "Appearance", "Security", "Timer and goals", "Subjects", "Data", "AI connections", "Superadmin", "Docs"]) {
    await expect(menu.getByRole("link", { name: label, exact: true })).toHaveCount(1);
  }
  await menu.getByRole("link", { name: "Security" }).click();
  await expect(page.getByRole("heading", { name: "Security", exact: true })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Security" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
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
  await expect(page.getByRole("cell", { name: "question_create", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "file_get_pages", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the app" })).toBeVisible();
});

test("signed in, the docs are inside the app", async ({ page, isMobile }) => {
  await login(page);
  await page.goto("/docs/timer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Study timer");
  await expect(page.getByRole("link", { name: "Open the app" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Calendar", exact: true }).filter({ visible: true }).first()).toBeVisible();
  if (!isMobile) {
    await page.getByRole("navigation", { name: "Docs" }).getByRole("link", { name: "Quiz" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Quiz");
  }
});

test("phone navigation: bottom bar and the rest behind it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await login(page);
  const link = (name: string) => page.getByRole("link", { name, exact: true }).filter({ visible: true });
  for (const label of ["Today", "Calendar", "Quiz", "Open the timer"]) await expect(link(label).or(page.getByRole("button", { name: label })).first()).toBeVisible();
  await page.getByRole("button", { name: "More pages" }).click();
  for (const label of ["Tests", "Progress", "Files", "Claude", "Settings"]) await expect(link(label).first()).toBeVisible();
  await link("Tests").first().click();
  await expect(page.getByRole("heading", { name: "Tests", exact: true })).toBeVisible();
});
