import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("superadmin adds a user who only sees their own data", async ({ page, browser }) => {
  const email = `e2e-${Date.now()}@example.com`;
  const password = "e2e-password-123";

  // Superadmin adds the user from the dashboard.
  await login(page);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Superadmin", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add user" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("E2E Student");
  await dialog.getByLabel("Email").fill(email);
  await dialog.getByLabel(/Temporary password/).fill(password);
  await dialog.getByLabel(/starting subjects/).check();
  await dialog.getByRole("button", { name: "Add user" }).click();
  await expect(page.getByText(email)).toBeVisible();

  // An admin-owned record the new user must not be able to reach.
  const adminSubjects = await (await page.request.get("/api/subjects")).json();
  const adminSubjectId = adminSubjects[0].id as string;

  // The new user signs in in a separate browser context.
  const ctx = await browser.newContext();
  const userPage = await ctx.newPage();
  await login(userPage, email, password);
  const own = await (await userPage.request.get("/api/subjects")).json();
  expect(own.map((s: { name: string }) => s.name).sort()).toEqual(["Biology", "Computer Science", "Physics"]);
  expect(own.some((s: { id: string }) => s.id === adminSubjectId)).toBe(false);

  expect((await userPage.request.get(`/api/subjects/${adminSubjectId}`)).status()).toBe(404);
  expect((await userPage.request.get(`/api/topics?subjectId=${adminSubjectId}`)).status()).toBe(404);
  expect((await userPage.request.get("/api/admin/users")).status()).toBe(403);
  const res = await userPage.goto("/admin");
  expect(res?.status()).toBe(404);

  // No Superadmin item in a normal user's menu.
  await userPage.goto("/");
  await userPage.getByRole("button", { name: "Open profile menu" }).filter({ visible: true }).click();
  await expect(userPage.getByRole("menuitem", { name: "Settings", exact: true })).toBeVisible();
  await expect(userPage.getByRole("menuitem", { name: "Superadmin" })).toHaveCount(0);
  await userPage.keyboard.press("Escape");

  // Disabling the account signs the user out straight away.
  const users = await (await page.request.get("/api/admin/users")).json();
  const created = users.find((u: { email: string }) => u.email === email);
  expect((await page.request.patch(`/api/admin/users/${created.id}`, { data: { disabled: true } })).ok()).toBeTruthy();
  expect((await userPage.request.get("/api/subjects")).status()).toBe(401);
  await ctx.close();

  // Clean up.
  expect((await page.request.delete(`/api/admin/users/${created.id}`)).ok()).toBeTruthy();
});
