import type { Metadata } from "next";
import { NewTaskForm } from "@/components/inbox/new-task-form";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/server/auth";
import { listFiles } from "@/server/services/files";
import { listTests } from "@/server/services/tests";
import { storageConfig } from "@/server/storage";

export const metadata: Metadata = { title: "New task for Claude" };

export default async function NewTaskPage({ searchParams }: PageProps<"/inbox/new">) {
  const user = await requireUser();
  const sp = await searchParams;
  const [files, tests] = await Promise.all([storageConfig() ? listFiles(user.id, { limit: 50 }) : [], listTests(user.id, { status: "all" })]);
  const kind = ["MARK_ANSWER", "MARK_TEST", "EXTRACT_QUESTIONS"].find((k) => k === sp.kind) as "MARK_ANSWER" | "MARK_TEST" | "EXTRACT_QUESTIONS" | undefined;
  return (
    <>
      <PageHeader title="New task for Claude" description="Choose what Claude should do, add the files, and you'll get a prompt to paste into Claude." />
      <NewTaskForm
        files={files.map((f) => ({ id: f.id, name: f.name, role: f.role, pages: f.pages }))}
        tests={tests.map((t) => ({ id: t.id, title: t.title, subjectId: t.subjectId }))}
        defaults={{
          testId: typeof sp.testId === "string" ? sp.testId : undefined,
          fileId: typeof sp.fileId === "string" ? sp.fileId : undefined,
          kind,
        }}
      />
    </>
  );
}
