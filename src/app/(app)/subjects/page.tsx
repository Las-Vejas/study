import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SubjectsManager } from "@/components/subjects/subjects-manager";
import { requireUser } from "@/server/auth";
import { listSubjects } from "@/server/data";

export const metadata: Metadata = { title: "Subjects" };

export default async function SubjectsPage() {
  const user = await requireUser();
  const subjects = await listSubjects(user.id);
  return (
    <>
      <PageHeader title="Subjects" description="Add, edit or remove the subjects you are studying." />
      <SubjectsManager subjects={subjects} />
    </>
  );
}
