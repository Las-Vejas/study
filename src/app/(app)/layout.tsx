import { AppShell } from "@/components/app-shell";
import { QuestionDialogProvider } from "@/components/question-dialog";
import { UserProvider } from "@/components/user-context";
import { requireUser } from "@/server/auth";
import { loadCatalog } from "@/server/data";

// Every page reads live data from the database.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const catalog = await loadCatalog(user.id);
  return (
    <UserProvider user={{ id: user.id, name: user.name, email: user.email, role: user.role, timeZone: user.timeZone }}>
      <QuestionDialogProvider catalog={catalog}>
        <AppShell>{children}</AppShell>
      </QuestionDialogProvider>
    </UserProvider>
  );
}
