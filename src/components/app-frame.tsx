import { cookies } from "next/headers";
import { SIDEBAR_COOKIE } from "@las-vejas/field/sheet";
import { AppShell } from "@/components/app-shell";
import { CatalogProvider } from "@/components/catalog-context";
import { ClaudeStatusProvider } from "@/components/claude/claude-status";
import { QuestionDialogProvider } from "@/components/question-dialog";
import { TimerProvider } from "@/components/timer/timer-provider";
import { UserProvider } from "@/components/user-context";
import type { CurrentUser } from "@/server/auth";
import { loadCatalog } from "@/server/data";
import { shellFeatures } from "@/server/services/shell";
import { getSettings } from "@/server/services/settings";
import { getTimer } from "@/server/services/timer";

/** Everything around a page for someone who is signed in: tabs, search, sidebar and the running timer. */
export async function AppFrame({ user, children }: { user: CurrentUser; children: React.ReactNode }) {
  const [catalog, timer, settings, features, store] = await Promise.all([
    loadCatalog(user.id),
    getTimer(user.id),
    getSettings(user.id),
    shellFeatures(user.id),
    cookies(),
  ]);
  return (
    <UserProvider user={{ id: user.id, name: user.name, email: user.email, role: user.role, timeZone: user.timeZone }}>
      <CatalogProvider catalog={catalog}>
        <QuestionDialogProvider catalog={catalog}>
          <TimerProvider initial={timer} settings={settings}>
            <ClaudeStatusProvider connected={features.claudeConnected}>
              <AppShell features={features} sidebar={store.get(SIDEBAR_COOKIE)?.value === "1"}>
                {children}
              </AppShell>
            </ClaudeStatusProvider>
          </TimerProvider>
        </QuestionDialogProvider>
      </CatalogProvider>
    </UserProvider>
  );
}
