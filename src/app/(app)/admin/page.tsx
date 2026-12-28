import type { Metadata } from "next";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { Section, Stat } from "@/components/section";
import { formatKey } from "@/lib/calendar-dates";
import { Bars } from "@/components/graphs/charts";
import { UsersTable } from "@/components/admin/users-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { dayKey, formatDateTime, startOfWeek } from "@/lib/timezone";
import { listUsersWithCounts, questionCountsByUser } from "@/server/admin";
import { requireSuperadmin } from "@/server/auth";
import { adminStorageOverview } from "@/server/services/admin-storage";
import { StorageAdmin } from "@/components/admin/storage-admin";
import { AdminExtras } from "@/components/admin/admin-extras";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "Superadmin" };

const ACTION_LABELS: Record<string, string> = {
  "auth.login": "Signed in",
  "auth.login_failed": "Failed sign-in",
  "user.password_changed": "Changed password",
  "user.email_changed": "Changed email",
  "token.created": "Created access token",
  "token.revoked": "Revoked access token",
  "oauth.client_registered": "MCP client registered",
  "oauth.authorized": "Connected an app",
  "oauth.disconnected": "Disconnected an app",
  "data.import": "Imported CSV",
  "admin.user_created": "Added user",
  "admin.user_updated": "Changed user",
  "admin.user_deleted": "Deleted user",
  "admin.user_signed_out": "Signed user out",
};

function formatBytes(n: number) {
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function formatUptime(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

export default async function AdminPage() {
  const admin = await requireSuperadmin();
  const tz = admin.timeZone;
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 86_400_000);
  const dayAgo = new Date(now.getTime() - 86_400_000);

  const [users, counts, totals, recentQuestions, activeSessions, tokens, clients, failedLogins, audit, dbSize, storage] = await Promise.all([
    listUsersWithCounts(),
    questionCountsByUser(),
    Promise.all([db.subject.count(), db.topic.count(), db.questionLog.count()]),
    db.questionLog.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    db.session.count({ where: { expiresAt: { gt: now }, lastSeenAt: { gte: new Date(now.getTime() - 7 * 86_400_000) } } }),
    db.accessToken.groupBy({
      by: ["kind"],
      where: { revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }, { refreshExpiresAt: { gt: now } }] },
      _count: true,
    }),
    db.oAuthClient.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { _count: { select: { tokens: true } } } }),
    db.auditLog.count({ where: { action: "auth.login_failed", createdAt: { gte: dayAgo } } }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    db.$queryRaw<{ size: bigint }[]>`SELECT pg_database_size(current_database()) AS size`,
    adminStorageOverview(),
  ]);
  const [subjectCount, topicCount, questionCount] = totals;

  // Questions per day for the last 30 days, in the superadmin's time zone.
  const perDay = new Map<string, number>();
  for (let i = 29; i >= 0; i--) perDay.set(dayKey(new Date(now.getTime() - i * 86_400_000), tz), 0);
  for (const q of recentQuestions) {
    const k = dayKey(q.createdAt, tz);
    if (perDay.has(k)) perDay.set(k, perDay.get(k)! + 1);
  }
  const weekStart = startOfWeek(now, tz);
  const thisWeek = recentQuestions.filter((q) => q.createdAt >= weekStart).length;
  const activeUsers = users.filter((u) => !u.disabledAt && u.passwordHash).length;
  const tokenCount = (kind: "PERSONAL" | "OAUTH") => tokens.find((t) => t.kind === kind)?._count ?? 0;

  const days = [...perDay];
  return (
    <SettingsScreen section="admin" title="Superadmin" detail={`${users.length} users, ${questionCount} questions`}>
      <div className="grid gap-10">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          <Stat label="Users" note={`${activeUsers} can sign in`}>
            {users.length}
          </Stat>
          <Stat label="Questions this week" note={`${subjectCount} subjects, ${topicCount} topics`}>
            {thisWeek}
          </Stat>
          <Stat label="Active sessions" note="Last 7 days">
            {activeSessions}
          </Stat>
          <Stat label="Failed sign-ins" note="Last 24 hours" className={failedLogins >= 10 ? "text-destructive" : undefined}>
            {failedLogins}
          </Stat>
        </div>
        <Section title="Questions per day" note={`All users, last 30 days (${tz}).`}>
          <Bars
            label={`Questions per day, ${recentQuestions.length} in the last 30 days`}
            data={days.map(([day, v], i) => ({
              v,
              tip: `${formatKey(day, { day: "numeric", month: "short" })}: ${v}`,
              label: i === 0 || i === days.length - 1 ? formatKey(day, { day: "numeric", month: "short" }) : undefined,
            }))}
          />
        </Section>
        <Section title="Users" note="Superadmins see counts only, never other users&#39; questions or notes.">
          <UsersTable
            users={users.map((u) => ({
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              disabled: !!u.disabledAt,
              canSignIn: !!u.passwordHash,
              questions: counts.get(u.id) ?? 0,
              subjects: u._count.subjects,
              sessions: u._count.sessions,
              lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
            }))}
          />
          </Section>
        <Section title="System" note="This app instance.">
          <dl className="grid grid-cols-2 gap-y-2 max-w-sm">
            <dt className="text-muted-foreground">Database</dt>
            <dd className="text-right">
              Up
            </dd>
            <dt className="text-muted-foreground">Database size</dt>
            <dd className="text-right">{formatBytes(Number(dbSize[0]?.size ?? 0))}</dd>
            <dt className="text-muted-foreground">Uptime</dt>
            <dd className="text-right">{formatUptime(process.uptime())}</dd>
            <dt className="text-muted-foreground">Node.js</dt>
            <dd className="text-right">{process.version}</dd>
            <dt className="text-muted-foreground">Access tokens</dt>
            <dd className="text-right">{tokenCount("PERSONAL")}</dd>
            <dt className="text-muted-foreground">OAuth tokens</dt>
            <dd className="text-right">{tokenCount("OAUTH")}</dd>
          </dl>
        </Section>
        <StorageAdmin data={JSON.parse(JSON.stringify(storage))} />
        <AdminExtras />
        <Section title="Recent activity" note="Sign-ins, account changes, tokens and imports.">
          {audit.length === 0 ? (
            <p className="text-muted-foreground">Nothing yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Who</TableHead>
                  <TableHead>What</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audit.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(a.createdAt, tz)}</TableCell>
                    <TableCell className="max-w-40 truncate">{a.email ?? "Unknown"}</TableCell>
                    <TableCell className="whitespace-normal">
                      <span className={a.action === "auth.login_failed" ? "text-destructive" : undefined}>
                        {ACTION_LABELS[a.action] ?? a.action}
                      </span>
                      {a.detail && <span className="text-muted-foreground">, {a.detail}</span>}
                      {a.ip && <span className="block text-xs text-muted-foreground">{a.ip}</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Section>
        <Section title="MCP clients" note="Apps registered through OAuth (latest 10).">
          {clients.length === 0 ? (
            <p className="text-muted-foreground">None yet.</p>
          ) : (
            <ul className="rows">
              {clients.map((c) => (
                <li key={c.id} className="py-2.5">
                  <p className="font-[550]">{c.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Registered {formatDateTime(c.createdAt, tz)}, {c._count.tokens} token{c._count.tokens === 1 ? "" : "s"} issued
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </SettingsScreen>
  );
}
