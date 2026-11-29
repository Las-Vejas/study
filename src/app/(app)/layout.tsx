import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CatalogProvider } from "@/components/catalog-context";
import { ClaudeStatusProvider } from "@/components/claude/claude-status";
import { QuestionDialogProvider } from "@/components/question-dialog";
import { TimerProvider } from "@/components/timer/timer-provider";
import { UserProvider } from "@/components/user-context";
import { requireUser } from "@/server/auth";
import { loadCatalog } from "@/server/data";
import { shellFeatures } from "@/server/services/shell";
import { getSettings } from "@/server/services/settings";
import { getTimer } from "@/server/services/timer";

// Every page reads live data from the database.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [catalog, timer, settings, features] = await Promise.all([
    loadCatalog(user.id),
    getTimer(user.id),
    getSettings(user.id),
    shellFeatures(user.id),
  ]);
  // New accounts without subjects pick them first; once done or skipped, never again.
  if (!user.onboarded && catalog.length === 0) redirect("/welcome");
  return (
    <UserProvider user={{ id: user.id, name: user.name, email: user.email, role: user.role, timeZone: user.timeZone }}>
      <CatalogProvider catalog={catalog}>
        <QuestionDialogProvider catalog={catalog}>
          <TimerProvider initial={timer} settings={settings}>
            <ClaudeStatusProvider connected={features.claudeConnected}>
              <AppShell features={features}>{children}</AppShell>
            </ClaudeStatusProvider>
          </TimerProvider>
        </QuestionDialogProvider>
      </CatalogProvider>
    </UserProvider>
  );
}
