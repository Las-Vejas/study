import { expect, type Page } from "@playwright/test";

export const ADMIN_EMAIL = process.env.SUPERADMIN_EMAIL ?? "";
export const ADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || process.env.APP_PASSWORD || "";

export async function login(page: Page, email = ADMIN_EMAIL, password = ADMIN_PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

export async function mcpCall(
  request: import("@playwright/test").APIRequestContext,
  token: string,
  method: string,
  params: Record<string, unknown> = {},
) {
  const res = await request.post("/api/mcp", {
    headers: { authorization: `Bearer ${token}`, accept: "application/json, text/event-stream" },
    data: { jsonrpc: "2.0", id: 1, method, params },
  });
  return { status: res.status(), body: res.status() === 200 ? await res.json() : null };
}
