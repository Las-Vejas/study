import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ConnectionsPanel, type ConnectionItem } from "@/components/settings/connections-panel";
import { ProfileForm } from "@/components/settings/profile-form";
import { SecurityPanel } from "@/components/settings/security-panel";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { requireUser } from "@/server/auth";
import { getBaseUrlFromHeaders } from "@/server/base-url";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const user = await requireUser();
  const { tab } = await searchParams;
  const now = new Date();
  const [row, sessions, tokens, oauthTokens, baseUrl] = await Promise.all([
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
  ]);

  const connections = new Map<string, ConnectionItem>();
  for (const t of oauthTokens) {
    if (!t.client) continue;
    const existing = connections.get(t.client.id);
    const lastUsed = t.lastUsedAt?.toISOString() ?? null;
    if (!existing) {
      connections.set(t.client.id, { clientId: t.client.id, name: t.client.name, connectedAt: t.createdAt.toISOString(), lastUsedAt: lastUsed });
    } else if (lastUsed && (!existing.lastUsedAt || lastUsed > existing.lastUsedAt)) {
      existing.lastUsedAt = lastUsed;
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Your profile, security and AI connections." />
      <SettingsTabs
        initialTab={typeof tab === "string" ? tab : "profile"}
        profile={<ProfileForm initial={{ name: row.name, email: row.email, timeZone: user.timeZone }} />}
        security={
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
        }
        connections={
          <ConnectionsPanel
            mcpUrl={`${baseUrl}/api/mcp`}
            tokens={tokens.map((t) => ({
              id: t.id,
              name: t.name,
              prefix: t.prefix,
              createdAt: t.createdAt.toISOString(),
              lastUsedAt: t.lastUsedAt?.toISOString() ?? null,
              expiresAt: t.expiresAt?.toISOString() ?? null,
            }))}
            connections={[...connections.values()]}
          />
        }
      />
    </>
  );
}
