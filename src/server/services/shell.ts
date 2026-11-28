import "server-only";
import { db } from "../db";

/** Small counts the navigation shows (badges), and whether Claude is connected. */
export async function shellFeatures(userId: string) {
  const now = new Date();
  const [tokens, drafts] = await Promise.all([
    db.accessToken.count({
      where: {
        userId,
        revokedAt: null,
        OR: [
          { kind: "PERSONAL", OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
          { kind: "OAUTH", refreshExpiresAt: { gt: now } },
        ],
      },
    }),
    db.revisionPlan.count({ where: { userId, status: "DRAFT" } }),
  ]);
  return { inboxCount: drafts, claudeConnected: tokens > 0 };
}
