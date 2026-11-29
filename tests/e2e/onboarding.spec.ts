import { expect, test, type Browser, type Page } from "@playwright/test";
import { login } from "./helpers";

async function newUser(admin: Page, browser: Browser) {
  const email = `e2e-welcome-${Date.now()}@example.com`;
  const password = "e2e-password-123";
  const res = await admin.request.post("/api/admin/users", {
    data: { name: "Wren Student", email, password, starterSubjects: false },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { id } = await res.json();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: /What are you studying/ })).toBeVisible();
  return { id, page, close: () => ctx.close() };
}

test("a new user picks presets and their own subjects on first sign-in", async ({ page, browser }) => {
  await login(page);
  const user = await newUser(page, browser);
  const welcome = user.page;

  await expect(welcome.getByRole("button", { name: "Pick at least one subject" })).toBeDisabled();
  await welcome.getByRole("checkbox", { name: "Physics" }).check();
  await welcome.getByRole("checkbox", { name: "Chemistry" }).check();
  await welcome.getByLabel("Subject", { exact: true }).fill("Art and Design");
  await welcome.getByLabel("Level").fill("GCSE");
  await welcome.getByRole("button", { name: "Add", exact: true }).click();
  await expect(welcome.getByRole("list", { name: "Your own subjects" })).toContainText("Art and Design");

  await welcome.getByRole("button", { name: "Continue with 3 subjects" }).click();
  await expect(welcome.getByRole("heading", { name: "Today", exact: true })).toBeVisible();

  const subjects = await (await welcome.request.get("/api/subjects")).json();
  expect(subjects.map((s: { name: string }) => s.name).sort()).toEqual(["Art and Design", "Chemistry", "Physics"]);
  const physics = subjects.find((s: { name: string }) => s.name === "Physics");
  expect(physics._count.topics).toBe(26);

  // The picker only shows once.
  await welcome.goto("/welcome");
  await expect(welcome.getByRole("heading", { name: "Today", exact: true })).toBeVisible();

  await user.close();
  expect((await page.request.delete(`/api/admin/users/${user.id}`)).ok()).toBeTruthy();
});

test("skipping the picker does not bring it back", async ({ page, browser }) => {
  await login(page);
  const user = await newUser(page, browser);
  await user.page.getByRole("button", { name: "Skip for now" }).click();
  await expect(user.page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
  await user.page.goto("/timer");
  await expect(user.page).toHaveURL(/\/timer$/);
  expect(await (await user.page.request.get("/api/subjects")).json()).toEqual([]);

  await user.close();
  expect((await page.request.delete(`/api/admin/users/${user.id}`)).ok()).toBeTruthy();
});
