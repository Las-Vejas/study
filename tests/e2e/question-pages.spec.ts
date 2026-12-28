import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("the question log shows 100 at a time and filters across all of them", async ({ page }) => {
  await login(page);
  const post = async (url: string, data: Record<string, unknown>) => {
    const res = await page.request.post(url, { data });
    expect(res.ok(), await res.text()).toBeTruthy();
    return res.json();
  };
  const subject = await post("/api/subjects", { name: `E2E Pages ${Date.now()}` });
  try {
    const topic = await post("/api/topics", { subjectId: subject.id, number: 1, name: "Paging" });
    // 205 questions; every one with an even number lost marks.
    const numbers = Array.from({ length: 205 }, (_, i) => i + 1);
    for (let i = 0; i < numbers.length; i += 10) {
      await Promise.all(
        numbers.slice(i, i + 10).map((n) =>
          post("/api/questions", { subjectId: subject.id, topicId: topic.id, session: "June 2023", questionNumber: String(n), marks: 2, scoreGained: n % 2 ? 2 : 1 }),
        ),
      );
    }

    const rows = page.locator("tbody tr");
    const pager = page.getByRole("navigation", { name: "Page navigation" });
    const seen: string[] = [];
    const collect = async () => seen.push(...(await rows.locator("td:first-child div:first-child").evaluateAll((els) => els.map((e) => /Q(\d+)/.exec(e.textContent ?? "")?.[1] ?? "").filter(Boolean))));

    await page.goto(`/questions?subject=${subject.id}`);
    await expect(pager).toContainText("1–100 of 205");
    await expect(rows).toHaveCount(100);
    await collect();
    await pager.getByRole("link", { name: "Next" }).click();
    await expect(pager).toContainText("101–200 of 205");
    await collect();
    await pager.getByRole("link", { name: "Next" }).click();
    await expect(pager).toContainText("201–205 of 205");
    await expect(pager.getByRole("link", { name: "Next" })).toHaveCount(0);
    await collect();
    // Every question is on exactly one page.
    expect([...new Set(seen)].map(Number).sort((a, b) => a - b)).toEqual(numbers);

    // Leaving an unchanged score field keeps the page; a filter starts again from the first.
    await page.getByLabel("Minimum score percent").focus();
    await page.getByLabel("Maximum score percent").focus();
    await pager.getByRole("link", { name: "Previous" }).click();
    await expect(pager).toContainText("101–200 of 205");
    await page.getByLabel("Maximum score percent").fill("60");
    await page.getByLabel("Maximum score percent").blur();
    await expect(pager).toContainText("1–100 of 102");
    await page.getByRole("link", { name: "Lost marks" }).click();
    await expect(page).toHaveURL(/lost=1/);
    await expect(pager).toContainText("1–100 of 102");

    // A page past the end shows the last one.
    await page.goto(`/questions?subject=${subject.id}&page=99`);
    await expect(pager).toContainText("201–205 of 205");

    // The topic's own page does the same, with figures for all of its questions.
    await page.goto(`/topics/${topic.id}`);
    await expect(rows).toHaveCount(100);
    await expect(page.getByText("308 of 410 marks")).toBeVisible();
    await pager.getByRole("link", { name: "Next" }).click();
    await expect(pager).toContainText("101–200 of 205");
    await expect(page.getByText("308 of 410 marks")).toBeVisible();
  } finally {
    await page.request.delete(`/api/subjects/${subject.id}?deleteQuestions=true`);
  }
});
