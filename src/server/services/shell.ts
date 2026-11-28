import "server-only";
import { db } from "../db";
import { inboxCounts } from "./tasks";

/** Small counts the navigation shows (badges), and whether Claude is connected. */
export async function shellFeatures(userId: string) {
  const now = new Date();
  const [tokens, inbox] = await Promise.all([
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
    inboxCounts(userId),
  ]);
  return { inboxCount: inbox.total, claudeConnected: tokens > 0 };
}
