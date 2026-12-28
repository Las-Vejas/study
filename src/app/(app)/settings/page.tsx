import type { Metadata } from "next";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { AppearancePanel } from "@/components/appearance/appearance-panel";
import { BracketPanel } from "@/components/settings/bracket-panel";
import { ConnectionsPanel, type ConnectionItem } from "@/components/settings/connections-panel";
import { RecallPanel } from "@/components/settings/recall-panel";
import { ProfileForm } from "@/components/settings/profile-form";
import { SecurityPanel } from "@/components/settings/security-panel";
import { StudyExtras } from "@/components/settings/study-extras";
import { StudySettingsForm } from "@/components/settings/study-settings-form";
import { getRecall } from "@/server/services/recall";
import { getBracket } from "@/server/services/bracket";
import { getSettings } from "@/server/services/settings";
import { requireUser } from "@/server/auth";
import { getBaseUrlFromHeaders } from "@/server/base-url";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const user = await requireUser();
  const { tab } = await searchParams;
  const now = new Date();
  const [row, sessions, tokens, oauthTokens, baseUrl, studySettings, bracket, recall] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: user.id }, select: { name: true, email: true, timezone: true } }),
    db.session.findMany({ where: { userId: user.id, expiresAt: { gt: now } }, orderBy: { lastSeenAt: "desc" } }),
    db.accessToken.findMany({
      where: { userId: user.id, kind: "PERSONAL", revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      orderBy: { createdAt: "desc" },
    }),
    // An OAuth app counts as connected while it holds a usable refresh token.
    db.accessToken.findMany({
      where: { userId: user.id, kind: "OAUTH", revokedAt: null, refreshExpiresAt: { gt: now } },
      include: { client: { select: { id: true, name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    getBaseUrlFromHeaders(),
    getSettings(user.id),
    getBracket(user.id),
    getRecall(user.id),
  ]);

  const connections = new Map<string, ConnectionItem>();
  for (const t of oauthTokens) {
    if (!t.client) continue;
    const existing = connections.get(t.client.id);
    const lastUsed = t.lastUsedAt?.toISOString() ?? null;
    if (!existing) {
      connections.set(t.client.id, { clientId: t.client.id, name: t.client.name, connectedAt: t.createdAt.toISOString(), lastUsedAt: lastUsed, scopes: t.scopes });
    } else if (lastUsed && (!existing.lastUsedAt || lastUsed > existing.lastUsedAt)) {
      existing.lastUsedAt = lastUsed;
    }
  }

  const tabs = [
    { key: "profile", title: "Profile", detail: row.email, content: <ProfileForm initial={{ name: row.name, email: row.email, timeZone: user.timeZone }} /> },
    {
      key: "study",
      title: "Timer and goals",
      detail: "How long you study, and your calendar feeds",
      content: (
        <div className="grid gap-10">
          <StudySettingsForm initial={studySettings} />
          <StudyExtras user={user} baseUrl={baseUrl} />
        </div>
      ),
    },
    { key: "bracket", title: "Bracket", detail: "Your scores and mistakes from past papers", content: <BracketPanel initial={bracket} /> },
    { key: "recall", title: "Recall", detail: "Your flashcard time, logged by itself", content: <RecallPanel initial={recall} /> },
    { key: "appearance", title: "Appearance", detail: "Light, dark, or the same as your device", content: <AppearancePanel /> },
    {
      key: "security",
      title: "Security",
      detail: "Your password and where you are signed in",
      content: (
        <SecurityPanel
          sessions={sessions.map((s) => ({
            id: s.id,
            userAgent: s.userAgent,
            ip: s.ip,
            createdAt: s.createdAt.toISOString(),
            lastSeenAt: s.lastSeenAt.toISOString(),
            current: s.id === user.sessionId,
          }))}
        />
      ),
    },
    {
      key: "connections",
      title: "AI connections",
      detail: "Let Claude read and add to your study data",
      content: (
        <ConnectionsPanel
          mcpUrl={`${baseUrl}/api/mcp`}
          tokens={tokens.map((t) => ({
            id: t.id,
            name: t.name,
            prefix: t.prefix,
            createdAt: t.createdAt.toISOString(),
            lastUsedAt: t.lastUsedAt?.toISOString() ?? null,
            expiresAt: t.expiresAt?.toISOString() ?? null,
            scopes: t.scopes,
          }))}
          connections={[...connections.values()]}
        />
      ),
    },
  ] as const;
  const open = tabs.find((t) => t.key === tab) ?? tabs[0];

  return (
    <SettingsScreen section={open.key} title={open.title} detail={open.detail}>
      {open.content}
    </SettingsScreen>
  );
}
