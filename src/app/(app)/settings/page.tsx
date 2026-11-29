import type { Metadata } from "next";
import { AppearancePanel } from "@/components/appearance/appearance-panel";
import { PageHeader } from "@/components/page-header";
import { ConnectionsPanel, type ConnectionItem } from "@/components/settings/connections-panel";
import { ProfileForm } from "@/components/settings/profile-form";
import { SecurityPanel } from "@/components/settings/security-panel";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { StudyExtras } from "@/components/settings/study-extras";
import { StudySettingsForm } from "@/components/settings/study-settings-form";
import { getSettings } from "@/server/services/settings";
import { requireUser } from "@/server/auth";
import { getBaseUrlFromHeaders } from "@/server/base-url";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const user = await requireUser();
  const { tab } = await searchParams;
  const now = new Date();
  const [row, sessions, tokens, oauthTokens, baseUrl, studySettings] = await Promise.all([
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
    { key: "profile", label: "Profile", content: <ProfileForm initial={{ name: row.name, email: row.email, timeZone: user.timeZone }} /> },
    {
      key: "study",
      label: "Study",
      content: (
        <div className="grid gap-6">
          <StudySettingsForm initial={studySettings} />
          <StudyExtras user={user} baseUrl={baseUrl} />
        </div>
      ),
    },
    { key: "appearance", label: "Appearance", content: <AppearancePanel /> },
    {
      key: "security",
      label: "Security",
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
      label: "AI connections",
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
  ];

  return (
    <>
      <PageHeader title="Settings" description="Your profile, study preferences, security and AI connections." />
      <SettingsTabs initialTab={typeof tab === "string" ? tab : "profile"} tabs={tabs} />
    </>
  );
}
