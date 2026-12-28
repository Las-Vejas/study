import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("add a subject, a topic and a question, then see it on Progress", async ({ page }) => {
  const name = `E2E Chemistry ${Date.now()}`;
  await login(page);

  // Subject
  await page.goto("/subjects");
  await page.getByRole("button", { name: "Add subject" }).first().click();
  const subjectDialog = page.getByRole("dialog");
  await subjectDialog.getByLabel("Name").fill(name);
  await subjectDialog.getByLabel("Code").fill("9701");
  await subjectDialog.getByRole("button", { name: "Add subject" }).click();
  await expect(page.getByText(name)).toBeVisible();

  // Topic (via the topics page for the new subject)
  await page.getByRole("button", { name: `Actions for ${name}` }).click();
  await page.getByRole("menuitem", { name: "Manage topics and papers" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Add topic" }).first().click();
  const topicDialog = page.getByRole("dialog");
  await topicDialog.getByLabel("Name").fill("Atomic structure");
  await topicDialog.getByRole("button", { name: "Add topic" }).click();
  await expect(page.getByRole("link", { name: "Atomic structure" })).toBeVisible();

  // Question
  await page.goto("/questions");
  await page.getByRole("button", { name: "New question" }).first().click();
  const q = page.getByRole("dialog");
  await q.getByRole("combobox").first().click();
  await page.getByRole("option", { name }).click();
  await q.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: /Atomic structure/ }).click();
  await q.getByLabel("Session").fill("June 2023");
  await q.getByLabel("Question number").fill("2(a)");
  await q.getByLabel("Marks available").fill("4");

  // Score higher than marks is refused by the form.
  await q.getByLabel("Score gained").fill("5");
  await q.getByRole("button", { name: "Log question" }).click();
  await expect(q.getByText("Score cannot be higher than marks")).toBeVisible();

  await q.getByLabel("Score gained").fill("3");
  await q.getByRole("button", { name: "Log question" }).click();
  await expect(page.getByText("Question logged")).toBeVisible();

  // Progress for the new subject shows the data.
  const subjects = await (await page.request.get("/api/subjects")).json();
  const subject = subjects.find((s: { name: string }) => s.name === name);
  await page.goto(`/progress?subject=${subject.id}`);
  await expect(page.getByText("75%").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Atomic structure" })).toBeVisible();

  // The API refuses a topic from another subject.
  const physics = subjects.find((s: { name: string }) => s.name === "Physics");
  if (physics) {
    const topics = await (await page.request.get(`/api/topics?subjectId=${subject.id}`)).json();
    const res = await page.request.post("/api/questions", {
      data: { subjectId: physics.id, topicId: topics[0].id, session: "June 2023", questionNumber: "1", marks: 2, scoreGained: 1 },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).fields.topicId).toBe("Topic does not belong to the selected subject");
  }

  // Clean up.
  const del = await page.request.delete(`/api/subjects/${subject.id}?deleteQuestions=true`);
  expect(del.ok()).toBeTruthy();
});
