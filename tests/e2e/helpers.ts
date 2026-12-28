import { expect, type Page } from "@playwright/test";

export const ADMIN_EMAIL = process.env.SUPERADMIN_EMAIL ?? "";
export const ADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || process.env.APP_PASSWORD || "";

/** Today's title is what comes next, so look at the open page in the navigation instead. */
export async function expectToday(page: Page) {
  await expect(page.getByRole("link", { name: "Today", exact: true }).filter({ visible: true }).first()).toHaveAttribute("aria-current", "page");
}

export async function login(page: Page, email = ADMIN_EMAIL, password = ADMIN_PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expectToday(page);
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

export async function createToken(request: import("@playwright/test").APIRequestContext, scopes?: string[]) {
  const res = await request.post("/api/me/tokens", { data: { name: `E2E token ${Date.now()}`, ...(scopes ? { scopes } : {}) } });
  expect(res.status()).toBe(201);
  return (await res.json()) as { id: string; token: string };
}

export function toolJson(body: { result: { content: { type: string; text: string }[]; isError?: boolean } }) {
  if (body.result.isError) throw new Error(body.result.content[0].text);
  return JSON.parse(body.result.content[0].text);
}

/** Uploads a file the way the browser does: presign, PUT to storage, confirm. */
export async function uploadFile(request: import("@playwright/test").APIRequestContext, filePath: string, mimeType: string, extra: Record<string, unknown> = {}) {
  const { readFileSync } = await import("node:fs");
  const bytes = readFileSync(filePath);
  const name = filePath.split("/").pop()!;
  const created = await request.post("/api/files/uploads", { data: { name, mimeType, size: bytes.length, ...extra } });
  expect(created.status(), await created.text()).toBe(201);
  const { file, upload } = await created.json();
  const put = await request.fetch(upload.url, { method: "PUT", headers: { "Content-Type": mimeType }, data: bytes });
  expect(put.ok()).toBeTruthy();
  const confirmed = await request.post(`/api/files/${file.id}/confirm`);
  expect(confirmed.ok()).toBeTruthy();
  return (await confirmed.json()) as { id: string; pages: number };
}

export async function storageAvailable(request: import("@playwright/test").APIRequestContext) {
  return (await request.get("/api/files/usage")).status() === 200;
}
