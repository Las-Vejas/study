import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("add the topics Bracket has for a syllabus, keeping your own", async ({ page }) => {
  await login(page);
  const subject = await (await page.request.post("/api/subjects", { data: { name: `E2E Maths ${Date.now()}`, code: "9709" } })).json();
  try {
    const own = await page.request.post("/api/topics", { data: { subjectId: subject.id, number: 5, name: "Quadratics" } });
    expect(own.ok()).toBeTruthy();
    await page.goto(`/topics?subject=${subject.id}`);
    const add = page.getByRole("button", { name: /^Add \d+ from Bracket$/ });
    await add.click();
    await expect(page.getByRole("link", { name: "P1: Functions" })).toBeVisible();
    await expect(add).toHaveCount(0);

    const topics: { name: string; number: number }[] = await (await page.request.get(`/api/topics?subjectId=${subject.id}`)).json();
    expect(topics[0]).toMatchObject({ number: 5, name: "Quadratics" });
    expect(topics.some((t) => t.name === "P1: Quadratics")).toBe(false);
    // Doing it again adds nothing.
    const again = await page.request.post("/api/topics/bracket", { data: { subjectId: subject.id } });
    expect(await again.json()).toEqual({ added: 0 });
  } finally {
    await page.request.delete(`/api/subjects/${subject.id}`);
  }
});
