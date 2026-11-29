import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SubjectPicker } from "@/components/subjects/subject-picker";
import { requireUser } from "@/server/auth";
import { listSubjects } from "@/server/data";
import { listSubjectPresets } from "@/server/services/onboarding";

export const metadata: Metadata = { title: "Welcome" };
export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const user = await requireUser();
  const [subjects, presets] = await Promise.all([listSubjects(user.id), listSubjectPresets()]);
  if (user.onboarded || subjects.length > 0) redirect("/");
  return (
    <div className="min-h-dvh bg-muted/40 px-4 py-10 sm:py-16">
      <SubjectPicker firstName={user.name.split(" ")[0]} presets={presets} />
    </div>
  );
}
